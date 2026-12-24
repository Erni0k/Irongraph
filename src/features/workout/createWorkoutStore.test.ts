import { META_KEYS, setMeta } from '@/db/repositories/appMeta';
import { planContent } from '@/db/repositories/contentMapping';
import { updateExercise } from '@/db/repositories/exercises';
import { createPlan, getPlanDetail } from '@/db/repositories/plans';
import { setSetting } from '@/db/repositories/settings';
import { getActiveWorkout, getWorkoutDetail } from '@/db/repositories/workouts';
import {
  logWorkout,
  makeExercise,
  makeLoggedExercise,
  makePlannedExercise,
} from '@/db/testing/fixtures';
import { createTestContext, TEST_START_TIME, type TestContext } from '@/db/testing/testDatabase';
import { linkWithNext } from '@/lib/exerciseOrder';
import { addExercises, addSet, removeSet, updateEntry, updateSet } from '@/lib/workoutContent';

import { createWorkoutStore, type WorkoutStore } from './createWorkoutStore';

let ctx: TestContext;
let store: WorkoutStore;

beforeEach(() => {
  ctx = createTestContext();
  store = createWorkoutStore(ctx);
});

afterEach(() => {
  ctx.close();
});

const actions = () => store.getState();
const exercises = () => store.getState().workout?.exercises ?? [];
const sets = (index = 0) => exercises()[index]?.sets ?? [];

/** What a fresh start of the app would show: a new store over the same database. */
function restarted() {
  const next = createWorkoutStore(ctx);
  next.getState().resume();
  const { workout, rest } = next.getState();
  return { workout, rest };
}

const live = () => {
  const { workout, rest } = store.getState();
  return { workout, rest };
};

/** Starts a workout from a plan of `names`, each exercise with two sets of 100 × 5. */
function startPlanned(...names: string[]) {
  const target = { targetWeightKg: 100, targetReps: 5 };
  const plan = createPlan(ctx, {
    name: 'Legs',
    exercises: names.map((name) =>
      makePlannedExercise(makeExercise(ctx, name).id, { sets: [target, target] }),
    ),
  });
  actions().start({ name: plan.name, planId: plan.id });
  return plan;
}

describe('surviving a restart', () => {
  it('is idle without a workout', () => {
    expect(restarted()).toEqual({ workout: null, rest: null });
  });

  it('restores every edit, tick, note and the running rest', () => {
    startPlanned('Squat', 'Leg Curl');
    const press = makeExercise(ctx, 'Leg Press');
    actions().completeSet(sets()[0]!.id);
    ctx.advance(30_000);
    actions().edit((content) => addExercises(content, [press.id], ctx.newId));
    actions().edit((content) => linkWithNext(content, 1));
    actions().edit((content) => updateSet(content, sets(1)[1]!.id, { reps: 12, setType: 'drop' }));
    actions().setNote('Felt strong');
    actions().adjustRest(15);

    expect(live().workout?.exercises).toHaveLength(3);
    expect(live().rest).not.toBeNull();
    expect(restarted()).toEqual(live());
  });

  it('drops a rest that belongs to another set, as after restoring a backup', () => {
    startPlanned('Squat');
    const rest = { setId: 'gone', startedAt: ctx.now(), endsAt: ctx.now() + 60_000 };
    setMeta(ctx.db, META_KEYS.restTimer, JSON.stringify(rest));
    expect(restarted()).toEqual({ workout: live().workout, rest: null });
  });

  it('refuses a second workout and keeps the first', () => {
    startPlanned('Squat');
    expect(() => actions().start({ name: 'Other', planId: null })).toThrow();
    expect(restarted()).toEqual(live());
  });
});

describe('ticking sets', () => {
  it('fills empty values from the last workout with the exercise', () => {
    const bench = makeExercise(ctx, 'Bench Press');
    logWorkout(ctx, 'Push', [
      makeLoggedExercise(ctx, bench.id, { sets: [{ weightKg: 80, reps: 6, completedAt: 1 }] }),
    ]);
    actions().start({ name: 'Workout', planId: null });
    actions().edit((content) => addExercises(content, [bench.id], ctx.newId));

    expect(actions().completeSet(sets()[0]!.id)?.done).toBe(true);
    expect(sets()[0]).toMatchObject({ weightKg: 80, reps: 6, completedAt: ctx.now() });
  });

  it('tells which records the set broke, over the last workouts and the sets before it', () => {
    const bench = makeExercise(ctx, 'Bench Press');
    logWorkout(ctx, 'Push', [
      makeLoggedExercise(ctx, bench.id, { sets: [{ weightKg: 80, reps: 6, completedAt: 1 }] }),
    ]);
    actions().start({ name: 'Workout', planId: null });
    actions().edit((content) => addExercises(content, [bench.id], ctx.newId));
    actions().edit((content) =>
      updateEntry(content, content[0]!.id, (entry) => addSet(entry, ctx.newId())),
    );
    const tick = (setId: string, weightKg: number) => {
      actions().edit((content) => updateSet(content, setId, { weightKg, reps: 1 }));
      const result = actions().completeSet(setId);
      return result?.done ? result.records : null;
    };
    const heaviest = { kind: 'heaviest_weight', value: 85 };
    const [first, second] = sets();

    expect(tick(first!.id, 85)).toEqual([heaviest, { kind: 'rep_record', reps: 1, value: 85 }]);
    expect(tick(second!.id, 85)).toEqual([]);
    // Ticked by mistake: once undone, the set no longer has a record to defend.
    actions().reopenSet(first!.id);
    actions().reopenSet(second!.id);
    expect(tick(second!.id, 85)).toContainEqual(heaviest);
  });

  it('refuses a set without values', () => {
    actions().start({ name: 'Workout', planId: null });
    const bench = makeExercise(ctx, 'Bench Press');
    actions().edit((content) => addExercises(content, [bench.id], ctx.newId));
    expect(actions().completeSet(sets()[0]!.id)).toEqual({ done: false, missing: 'weight' });
    expect(sets()[0]?.completedAt).toBeNull();
    expect(live().rest).toBeNull();
  });

  it('ignores a set done already, which would start its rest again', () => {
    startPlanned('Squat');
    const [first] = sets();
    actions().completeSet(first!.id);
    const before = live();
    ctx.advance(5_000);
    expect(actions().completeSet(first!.id)).toBeNull();
    expect(live()).toEqual(before);
  });

  it('starts the rest from the exercise or settings, and cancels it with the set', () => {
    startPlanned('Squat');
    const [first, second] = sets();
    setSetting(ctx, 'defaultRestSeconds', 75);
    actions().completeSet(first!.id);
    expect(live().rest).toEqual({
      setId: first!.id,
      startedAt: TEST_START_TIME,
      endsAt: TEST_START_TIME + 75_000,
    });

    updateExercise(ctx, exercises()[0]!.exerciseId, { restSeconds: 200 });
    actions().completeSet(second!.id);
    expect(live().rest?.endsAt).toBe(TEST_START_TIME + 200_000);

    actions().reopenSet(first!.id);
    expect(live().rest?.setId).toBe(second!.id);
    actions().reopenSet(second!.id);
    expect(live().rest).toBeNull();
    expect(sets().every((set) => set.completedAt === null)).toBe(true);
  });

  it('rests in a superset only after its last exercise, and drops an older rest', () => {
    startPlanned('Squat', 'Leg Curl');
    actions().edit((content) => linkWithNext(content, 0));
    actions().completeSet(sets(0)[0]!.id);
    expect(live().rest).toBeNull();
    actions().completeSet(sets(1)[0]!.id);
    expect(live().rest?.setId).toBe(sets(1)[0]!.id);
    actions().completeSet(sets(0)[1]!.id);
    expect(live().rest).toBeNull();
  });

  it('cancels the rest when its set is removed, not when another one is', () => {
    startPlanned('Squat');
    const [first, second] = sets();
    actions().completeSet(first!.id);
    actions().edit((content) => removeSet(content, second!.id));
    expect(live().rest?.setId).toBe(first!.id);
    actions().edit((content) => removeSet(content, first!.id));
    expect(live().rest).toBeNull();
    expect(restarted().rest).toBeNull();
  });

  it('extends, shortens and skips the rest', () => {
    startPlanned('Squat');
    actions().completeSet(sets()[0]!.id);
    const endsAt = live().rest!.endsAt;
    actions().adjustRest(15);
    expect(live().rest?.endsAt).toBe(endsAt + 15_000);
    actions().adjustRest(-30);
    expect(live().rest?.endsAt).toBe(endsAt - 15_000);
    actions().skipRest();
    expect(restarted().rest).toBeNull();
  });
});

describe('a rest changed from the notification', () => {
  /** Ticks a set off and returns the rest it started, as the notification knows it. */
  function startRest(set = sets()[0]!) {
    actions().completeSet(set.id);
    const { startedAt, endsAt } = live().rest!;
    return { startedAt, endsAt };
  }

  it('is extended or skipped, and stays so after a restart', () => {
    startPlanned('Squat');
    const shown = startRest();
    actions().moveRestEnd({ ...shown, endsAt: shown.endsAt + 15_000 });
    expect(live().rest?.endsAt).toBe(shown.endsAt + 15_000);
    expect(restarted()).toEqual(live());

    ctx.advance(20_000);
    actions().moveRestEnd({ ...shown, endsAt: ctx.now() });
    expect(live().rest).toBeNull();
    expect(restarted()).toEqual(live());
  });

  it('keeps counting from the new end when extended in the app afterwards', () => {
    startPlanned('Squat');
    const shown = startRest();
    actions().moveRestEnd({ ...shown, endsAt: shown.endsAt + 15_000 });
    actions().adjustRest(15);
    expect(live().rest?.endsAt).toBe(shown.endsAt + 30_000);
  });

  it('catches up on a change made while the app was closed', () => {
    startPlanned('Squat');
    const shown = startRest();
    const reopened = createWorkoutStore(ctx);
    reopened.getState().resume();
    reopened.getState().moveRestEnd({ ...shown, endsAt: shown.endsAt + 15_000 });
    expect(reopened.getState().rest?.endsAt).toBe(shown.endsAt + 15_000);
    expect(restarted().rest).toEqual(reopened.getState().rest);
  });

  it('ignores a change to an earlier or cancelled rest', () => {
    startPlanned('Squat', 'Leg Curl');
    actions().edit((content) => linkWithNext(content, 0));
    actions().completeSet(sets(0)[0]!.id);
    const earlier = startRest(sets(1)[0]);
    const late = { ...earlier, endsAt: earlier.endsAt + 15_000 };

    // The next superset round starts, which drops the rest, and ends with a new one.
    ctx.advance(30_000);
    actions().completeSet(sets(0)[1]!.id);
    actions().moveRestEnd(late);
    expect(live().rest).toBeNull();
    const current = startRest(sets(1)[1]);
    actions().moveRestEnd(late);
    expect(live().rest).toMatchObject(current);
  });
});

describe('ending a workout', () => {
  it('removes open sets and the exercises left empty', () => {
    startPlanned('Squat', 'Leg Curl');
    const id = live().workout!.id;
    actions().completeSet(sets()[0]!.id);
    ctx.advance(60_000);

    expect(actions().finish('remove')).toBe(id);
    expect(live()).toEqual({ workout: null, rest: null });
    expect(restarted()).toEqual({ workout: null, rest: null });
    const stored = getWorkoutDetail(ctx.db, id);
    expect(stored).toMatchObject({ status: 'finished', endedAt: TEST_START_TIME + 60_000 });
    expect(stored?.exercises.map((entry) => [entry.exercise.name, entry.sets.length])).toEqual([
      ['Squat', 1],
    ]);
  });

  it('ticks off open sets that have values and drops the rest', () => {
    startPlanned('Squat');
    const id = live().workout!.id;
    const curl = makeExercise(ctx, 'Curl');
    actions().edit((content) => addExercises(content, [curl.id], ctx.newId));
    actions().finish('complete');
    const stored = getWorkoutDetail(ctx.db, id);
    expect(stored?.exercises).toHaveLength(1);
    expect(stored?.exercises[0]?.sets.map((set) => set.completedAt)).toEqual([
      TEST_START_TIME,
      TEST_START_TIME,
    ]);
  });

  it('keeps no done set without the values it needs', () => {
    startPlanned('Squat');
    const id = live().workout!.id;
    const [first, second] = sets();
    actions().completeSet(first!.id);
    actions().completeSet(second!.id);
    actions().edit((content) => updateSet(content, second!.id, { reps: null }));
    actions().finish('remove');
    const stored = getWorkoutDetail(ctx.db, id);
    expect(stored?.exercises[0]?.sets.map((set) => set.id)).toEqual([first!.id]);
  });

  it('does not finish a workout with nothing done', () => {
    startPlanned('Squat');
    const before = live();
    expect(actions().finish('remove')).toBeNull();
    expect(live()).toEqual(before);
    expect(getActiveWorkout(ctx.db)).not.toBeNull();
  });

  it('discards the workout and leaves the plan alone', () => {
    const plan = startPlanned('Squat');
    const id = live().workout!.id;
    const content = planContent(getPlanDetail(ctx.db, plan.id)!);
    actions().completeSet(sets()[0]!.id);
    actions().discard();
    expect(live()).toEqual({ workout: null, rest: null });
    expect(getWorkoutDetail(ctx.db, id)).toBeNull();
    expect(planContent(getPlanDetail(ctx.db, plan.id)!)).toEqual(content);
  });

  it('ignores late taps after the workout ended', () => {
    startPlanned('Squat');
    const setId = sets()[0]!.id;
    actions().discard();
    actions().edit(() => []);
    actions().reopenSet(setId);
    actions().setNote('late');
    actions().moveRestEnd({ startedAt: TEST_START_TIME, endsAt: TEST_START_TIME });
    expect(actions().completeSet(setId)).toBeNull();
    expect(actions().finish('remove')).toBeNull();
    expect(live()).toEqual({ workout: null, rest: null });
  });
});
