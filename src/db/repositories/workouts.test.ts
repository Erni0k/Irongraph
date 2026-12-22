import { count } from 'drizzle-orm';

import { workoutSets } from '../schema';
import {
  logWorkout,
  makeExercise,
  makeLoggedExercise,
  makePlannedExercise,
} from '../testing/fixtures';
import { EXERCISE_TYPES, SET_TYPES } from '@/lib/exerciseCatalog';
import type { LoggedExercise, SetValues } from '@/lib/workoutContent';
import { workoutTotals } from '@/lib/workoutStats';
import { firstIndexByDay } from '@/lib/calendar';
import { seedSyntheticHistory, SYNTHETIC_TOTALS } from '../testing/syntheticHistory';
import { createTestContext, TEST_START_TIME, type TestContext } from '../testing/testDatabase';
import { workoutContent } from './contentMapping';
import { createFolder } from './folders';
import { getPlanDetail, createPlan } from './plans';
import {
  deleteWorkout,
  finishWorkout,
  getActiveWorkout,
  getPreviousPerformance,
  getFinishedWorkout,
  getWorkoutDetail,
  listExerciseHistory,
  listFinishedWorkouts,
  saveWorkoutAsPlan,
  saveWorkoutContent,
  saveWorkoutEdits,
  startWorkout,
  updateWorkout,
} from './workouts';

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

let ctx: TestContext;

beforeEach(() => {
  ctx = createTestContext();
});

afterEach(() => {
  ctx.close();
});

/** Logs a workout with one exercise and the given done sets (weight, reps). */
function logSets(name: string, exerciseId: string, sets: [number, number][]) {
  return logWorkout(ctx, name, [
    makeLoggedExercise(ctx, exerciseId, {
      sets: sets.map(([weightKg, reps]) => ({ weightKg, reps, completedAt: ctx.now() })),
    }),
  ]);
}

describe('starting a workout', () => {
  it('starts an empty workout as the active one', () => {
    const workout = startWorkout(ctx, { name: ' Empty workout ' });
    expect(getActiveWorkout(ctx.db)).toEqual({
      id: workout.id,
      planId: null,
      name: 'Empty workout',
      status: 'active',
      startedAt: TEST_START_TIME,
      endedAt: null,
      note: null,
      createdAt: TEST_START_TIME,
      updatedAt: TEST_START_TIME,
    });
  });

  it('copies a plan with targets as set values to tick off', () => {
    const squat = makeExercise(ctx, 'Squat');
    const plan = createPlan(ctx, {
      name: 'Legs',
      exercises: [
        makePlannedExercise(squat.id, {
          restSeconds: 180,
          supersetGroup: 2,
          sets: [
            { setType: 'warmup', targetReps: 10, targetWeightKg: 60 },
            { targetReps: 5, targetWeightKg: 120 },
          ],
        }),
      ],
    });

    const workout = startWorkout(ctx, { name: 'Legs', planId: plan.id });
    const detail = getWorkoutDetail(ctx.db, workout.id);

    expect(detail?.planId).toBe(plan.id);
    expect(detail?.exercises[0]).toMatchObject({ restSeconds: 180, supersetGroup: 2 });
    expect(
      detail?.exercises[0]?.sets.map((set) => [
        set.setType,
        set.weightKg,
        set.reps,
        set.completedAt,
      ]),
    ).toEqual([
      ['warmup', 60, 10, null],
      ['normal', 120, 5, null],
    ]);
  });

  it('refuses to start from a plan that does not exist', () => {
    expect(() => startWorkout(ctx, { name: 'Ghost', planId: 'missing' })).toThrow('unknown plan');
    expect(getActiveWorkout(ctx.db)).toBeNull();
  });

  it('allows only one active workout at a time', () => {
    startWorkout(ctx, { name: 'First' });
    expect(() => startWorkout(ctx, { name: 'Second' })).toThrow();
    expect(getActiveWorkout(ctx.db)?.name).toBe('First');
  });
});

describe('editing a workout', () => {
  it('saves only what changed: edits, additions, a new order and removals', () => {
    const bench = makeExercise(ctx, 'Bench Press');
    const row = makeExercise(ctx, 'Barbell Row');
    const incline = makeExercise(ctx, 'Incline Press');
    const workout = startWorkout(ctx, { name: 'Upper' });
    const first = makeLoggedExercise(ctx, bench.id, { sets: [{ weightKg: 100, reps: 5 }, {}] });
    const second = makeLoggedExercise(ctx, row.id, { restSeconds: 90, sets: [{ reps: 8 }] });
    const before = [first, second];
    saveWorkoutContent(ctx, workout.id, [], before);

    const set = { ...first.sets[0]!, reps: 6, rpe: 8.5, completedAt: TEST_START_TIME + 60_000 };
    const edited: LoggedExercise = {
      ...first,
      exerciseId: incline.id,
      note: 'Bench was taken',
      sets: [set],
    };
    const after = [second, edited, makeLoggedExercise(ctx, bench.id)];
    saveWorkoutContent(ctx, workout.id, before, after);

    const detail = getWorkoutDetail(ctx.db, workout.id);
    expect(detail === null ? null : workoutContent(detail)).toEqual(after);
    expect(detail?.exercises.map((entry) => [entry.exercise.name, entry.note])).toEqual([
      ['Barbell Row', null],
      ['Incline Press', 'Bench was taken'],
      ['Bench Press', null],
    ]);

    saveWorkoutContent(ctx, workout.id, after, [edited]);
    expect(getWorkoutDetail(ctx.db, workout.id)?.exercises).toHaveLength(1);
    expect(ctx.db.select({ value: count() }).from(workoutSets).get()?.value).toBe(1);
  });

  it('keeps the order of sets when one in the middle goes away', () => {
    const bench = makeExercise(ctx, 'Bench Press');
    const workout = startWorkout(ctx, { name: 'Upper' });
    const entry = makeLoggedExercise(ctx, bench.id, {
      sets: [{ reps: 1 }, { reps: 2 }, { reps: 3 }],
    });
    saveWorkoutContent(ctx, workout.id, [], [entry]);
    const shorter = { ...entry, sets: [entry.sets[0]!, entry.sets[2]!] };
    saveWorkoutContent(ctx, workout.id, [entry], [shorter]);
    expect(
      getWorkoutDetail(ctx.db, workout.id)?.exercises[0]?.sets.map((set) => [
        set.reps,
        set.position,
      ]),
    ).toEqual([
      [1, 0],
      [3, 1],
    ]);
  });

  it('marks a finished workout as updated, for reads that watch only workouts', () => {
    const bench = makeExercise(ctx, 'Bench Press');
    const workout = startWorkout(ctx, { name: 'Upper' });
    const entry = makeLoggedExercise(ctx, bench.id, { sets: [{ reps: 1 }] });
    const updatedAt = () => getWorkoutDetail(ctx.db, workout.id)?.updatedAt;
    ctx.advance(HOUR);
    saveWorkoutContent(ctx, workout.id, [], [entry]);
    expect(updatedAt()).toBe(TEST_START_TIME);
    finishWorkout(ctx, workout.id);
    ctx.advance(HOUR);
    saveWorkoutContent(ctx, workout.id, [entry], []);
    expect(updatedAt()).toBe(TEST_START_TIME + 2 * HOUR);
  });

  it('finishes only an active workout', () => {
    const workout = startWorkout(ctx, { name: 'Upper' });
    ctx.advance(HOUR);
    expect(finishWorkout(ctx, workout.id)).toBe(true);
    expect(finishWorkout(ctx, workout.id)).toBe(false);
    expect(getActiveWorkout(ctx.db)).toBeNull();
    expect(getWorkoutDetail(ctx.db, workout.id)).toMatchObject({
      status: 'finished',
      endedAt: TEST_START_TIME + HOUR,
    });
  });

  it('corrects dates and notes of a finished workout', () => {
    const workout = startWorkout(ctx, { name: 'Upper' });
    finishWorkout(ctx, workout.id);
    updateWorkout(ctx, workout.id, {
      startedAt: TEST_START_TIME - DAY,
      endedAt: TEST_START_TIME - DAY + HOUR,
      note: 'Felt strong',
    });
    expect(getWorkoutDetail(ctx.db, workout.id)).toMatchObject({
      startedAt: TEST_START_TIME - DAY,
      endedAt: TEST_START_TIME - DAY + HOUR,
      note: 'Felt strong',
    });
  });

  it('saves the editor of a finished workout, all or nothing', () => {
    const bench = makeExercise(ctx, 'Bench Press');
    const entry = makeLoggedExercise(ctx, bench.id, { sets: [{ weightKg: 100, reps: 5 }] });
    const { id } = logWorkout(ctx, 'Upper', [entry]);
    const edited = { ...entry, sets: [{ ...entry.sets[0]!, reps: 6 }] };
    const edits = {
      name: 'Push',
      note: 'Felt strong',
      startedAt: TEST_START_TIME - DAY,
      endedAt: TEST_START_TIME - DAY + HOUR,
      exercises: [edited],
    };
    saveWorkoutEdits(ctx, id, [entry], edits);
    const saved = getWorkoutDetail(ctx.db, id);
    expect(saved).toMatchObject({ ...edits, exercises: [{ sets: [{ reps: 6 }] }] });

    const broken = makeLoggedExercise(ctx, 'missing exercise');
    expect(() =>
      saveWorkoutEdits(ctx, id, [edited], { ...edits, name: 'Lost', exercises: [broken] }),
    ).toThrow();
    expect(getWorkoutDetail(ctx.db, id)).toEqual(saved);
  });

  it('deletes a workout with all its sets', () => {
    const bench = makeExercise(ctx, 'Bench Press');
    const workout = logSets('Upper', bench.id, [[100, 5]]);
    deleteWorkout(ctx, workout.id);
    expect(getWorkoutDetail(ctx.db, workout.id)).toBeNull();
    expect(ctx.db.select({ value: count() }).from(workoutSets).get()?.value).toBe(0);
  });
});

describe('history queries', () => {
  it('lists finished workouts newest first', () => {
    const bench = makeExercise(ctx, 'Bench Press');
    logSets('Monday', bench.id, [[100, 5]]);
    ctx.advance(DAY);
    logSets('Tuesday', bench.id, [[100, 5]]);
    ctx.advance(DAY);
    startWorkout(ctx, { name: 'In progress' });

    expect(listFinishedWorkouts(ctx.db).map((workout) => workout.name)).toEqual([
      'Tuesday',
      'Monday',
    ]);
  });

  it('reads one finished workout, but not the one in progress', () => {
    const workout = startWorkout(ctx, { name: 'Upper' });
    expect(getFinishedWorkout(ctx.db, workout.id)).toBeNull();
    ctx.advance(HOUR);
    finishWorkout(ctx, workout.id);
    expect(getFinishedWorkout(ctx.db, workout.id)?.endedAt).toBe(TEST_START_TIME + HOUR);
    expect(getFinishedWorkout(ctx.db, 'missing')).toBeNull();
  });

  it('adds up volume and working sets like workoutTotals', () => {
    const completedAt = ctx.now();
    const done = { weightKg: 100, reps: 5, durationS: 60, completedAt };
    // Every type of exercise and set, assistance, missing values and a set not done.
    const sets: Partial<SetValues>[] = [
      ...SET_TYPES.map((setType) => ({ ...done, setType })),
      { ...done, weightKg: -20 },
      { ...done, weightKg: null },
      { ...done, reps: null },
      { ...done, completedAt: null },
    ];
    const entries = EXERCISE_TYPES.map((type) =>
      makeLoggedExercise(ctx, makeExercise(ctx, type, type).id, { sets }),
    );
    logWorkout(ctx, 'Everything', entries);
    logWorkout(ctx, 'Nothing', []);

    const [nothing, everything] = listFinishedWorkouts(ctx.db);
    const totals = workoutTotals(EXERCISE_TYPES.map((type, i) => ({ type, ...entries[i]! })));
    expect(totals.volumeKg).toBeGreaterThan(0);
    expect(everything).toMatchObject(totals);
    expect(nothing).toMatchObject({ volumeKg: 0, workingSets: 0 });
  });

  it('reads thousands of workouts for the list and calendar in no time', () => {
    const workoutCount = 4000;
    seedSyntheticHistory(ctx, workoutCount);

    const start = performance.now();
    const list = listFinishedWorkouts(ctx.db);
    const days = firstIndexByDay(list.map((workout) => workout.startedAt));
    const elapsed = performance.now() - start;

    expect(list).toHaveLength(workoutCount);
    expect(list.at(-1)).toMatchObject(SYNTHETIC_TOTALS);
    expect(days.size).toBe(workoutCount);
    // Takes well under 100 ms on a PC; the limit leaves room for a slow, busy machine.
    expect(elapsed).toBeLessThan(1000);
  });

  it('returns the history of one exercise from finished workouts only', () => {
    const bench = makeExercise(ctx, 'Bench Press');
    const squat = makeExercise(ctx, 'Squat');
    logSets('Week 1', bench.id, [
      [100, 5],
      [100, 4],
    ]);
    ctx.advance(DAY);
    logSets('Legs', squat.id, [[140, 3]]);
    ctx.advance(DAY);
    const week2 = logSets('Week 2', bench.id, [[102.5, 5]]);
    const active = startWorkout(ctx, { name: 'Today' });
    saveWorkoutContent(
      ctx,
      active.id,
      [],
      [makeLoggedExercise(ctx, bench.id, { sets: [{ weightKg: 200, reps: 1 }] })],
    );

    const history = listExerciseHistory(ctx.db, bench.id);
    expect(history.map((entry) => entry.workoutName)).toEqual(['Week 2', 'Week 1']);
    expect(history[1]?.sets.map((set) => [set.weightKg, set.reps])).toEqual([
      [100, 5],
      [100, 4],
    ]);

    expect(getPreviousPerformance(ctx.db, bench.id)?.workoutId).toBe(week2.id);
    expect(getPreviousPerformance(ctx.db, bench.id, week2.startedAt)?.workoutName).toBe('Week 1');
    expect(getPreviousPerformance(ctx.db, makeExercise(ctx, 'Unused').id)).toBeNull();
  });
});

describe('saveWorkoutAsPlan', () => {
  it('turns logged sets into plan targets, 1:1', () => {
    const run = makeExercise(ctx, 'Run', 'distance_duration');
    const workout = logWorkout(ctx, 'Cardio', [
      makeLoggedExercise(ctx, run.id, {
        restSeconds: 60,
        sets: [{ durationS: 1500, distanceM: 5000 }],
      }),
    ]);

    const plan = saveWorkoutAsPlan(ctx, workout.id, { name: 'Easy run' });
    const detail = getPlanDetail(ctx.db, plan?.id ?? '');

    expect(detail?.name).toBe('Easy run');
    expect(detail?.exercises[0]).toMatchObject({ exerciseId: run.id, restSeconds: 60 });
    expect(detail?.exercises[0]?.sets[0]).toMatchObject({
      setType: 'normal',
      targetDurationS: 1500,
      targetDistanceM: 5000,
      targetReps: null,
      targetWeightKg: null,
    });
    expect(saveWorkoutAsPlan(ctx, 'missing', { name: 'x' })).toBeNull();
  });

  it('keeps order, supersets and set types, and outlives the workout', () => {
    const squat = makeExercise(ctx, 'Squat');
    const curl = makeExercise(ctx, 'Leg Curl');
    const raise = makeExercise(ctx, 'Calf Raise');
    const folder = createFolder(ctx, 'Routine');
    const workout = logWorkout(ctx, 'Legs', [
      makeLoggedExercise(ctx, squat.id, {
        sets: [
          { setType: 'warmup', weightKg: 60, reps: 8 },
          { weightKg: 100, reps: 5, rpe: 8, completedAt: ctx.now() },
          { setType: 'failure', weightKg: 100, reps: 4 },
        ],
      }),
      makeLoggedExercise(ctx, curl.id, {
        supersetGroup: 1,
        sets: [{ setType: 'drop', weightKg: 30, reps: 12 }],
      }),
      makeLoggedExercise(ctx, raise.id, { supersetGroup: 1 }),
    ]);

    const plan = saveWorkoutAsPlan(ctx, workout.id, { name: 'Legs', folderId: folder.id });
    deleteWorkout(ctx, workout.id);
    const detail = getPlanDetail(ctx.db, plan?.id ?? '');

    expect(detail?.folderId).toBe(folder.id);
    expect(detail?.exercises.map((entry) => [entry.exerciseId, entry.supersetGroup])).toEqual([
      [squat.id, null],
      [curl.id, 1],
      [raise.id, 1],
    ]);
    expect(
      detail?.exercises.map((entry) =>
        entry.sets.map((set) => [set.setType, set.targetWeightKg, set.targetReps]),
      ),
    ).toEqual([
      [
        ['warmup', 60, 8],
        ['normal', 100, 5],
        ['failure', 100, 4],
      ],
      [['drop', 30, 12]],
      [],
    ]);
  });
});
