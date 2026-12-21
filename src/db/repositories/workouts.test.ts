import { count } from 'drizzle-orm';

import { workoutSets } from '../schema';
import { makeExercise, makePlannedExercise } from '../testing/fixtures';
import { createTestContext, TEST_START_TIME, type TestContext } from '../testing/testDatabase';
import { createFolder } from './folders';
import { getPlanDetail, createPlan } from './plans';
import {
  addWorkoutExercise,
  addWorkoutSet,
  deleteWorkout,
  finishWorkout,
  getActiveWorkout,
  getPreviousPerformance,
  getWorkoutDetail,
  listExerciseHistory,
  listFinishedWorkouts,
  removeWorkoutExercise,
  removeWorkoutSet,
  reorderWorkoutExercises,
  saveWorkoutAsPlan,
  startWorkout,
  updateWorkout,
  updateWorkoutExercise,
  updateWorkoutSet,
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

/** Logs and finishes a workout with one exercise and the given sets (weight, reps). */
function logWorkout(name: string, exerciseId: string, sets: [number, number][]) {
  const workout = startWorkout(ctx, { name });
  const entry = addWorkoutExercise(ctx, workout.id, exerciseId);
  for (const [weightKg, reps] of sets) {
    addWorkoutSet(ctx, entry.id, { weightKg, reps, completedAt: ctx.now() });
  }
  ctx.advance(HOUR);
  finishWorkout(ctx, workout.id);
  return workout;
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
  it('adds, edits, ticks off, reorders and removes exercises and sets', () => {
    const bench = makeExercise(ctx, 'Bench Press');
    const row = makeExercise(ctx, 'Barbell Row');
    const incline = makeExercise(ctx, 'Incline Press');
    const workout = startWorkout(ctx, { name: 'Upper' });
    const first = addWorkoutExercise(ctx, workout.id, bench.id);
    const second = addWorkoutExercise(ctx, workout.id, row.id, { restSeconds: 90 });
    const set = addWorkoutSet(ctx, first.id, { weightKg: 100, reps: 5 });
    const dropped = addWorkoutSet(ctx, first.id);

    updateWorkoutSet(ctx, set.id, { reps: 6, rpe: 8.5, completedAt: TEST_START_TIME + 60_000 });
    removeWorkoutSet(ctx, dropped.id);
    updateWorkoutExercise(ctx, first.id, { exerciseId: incline.id, note: 'Bench was taken' });
    reorderWorkoutExercises(ctx, workout.id, [second.id, first.id]);

    const detail = getWorkoutDetail(ctx.db, workout.id);
    expect(detail?.exercises.map((entry) => [entry.exercise.name, entry.note])).toEqual([
      ['Barbell Row', null],
      ['Incline Press', 'Bench was taken'],
    ]);
    expect(detail?.exercises[1]?.sets).toEqual([
      {
        id: set.id,
        workoutExerciseId: first.id,
        position: 0,
        setType: 'normal',
        weightKg: 100,
        reps: 6,
        durationS: null,
        distanceM: null,
        rpe: 8.5,
        completedAt: TEST_START_TIME + 60_000,
      },
    ]);

    removeWorkoutExercise(ctx, second.id);
    expect(getWorkoutDetail(ctx.db, workout.id)?.exercises).toHaveLength(1);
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

  it('deletes a workout with all its sets', () => {
    const bench = makeExercise(ctx, 'Bench Press');
    const workout = logWorkout('Upper', bench.id, [[100, 5]]);
    deleteWorkout(ctx, workout.id);
    expect(getWorkoutDetail(ctx.db, workout.id)).toBeNull();
    expect(ctx.db.select({ value: count() }).from(workoutSets).get()?.value).toBe(0);
  });
});

describe('history queries', () => {
  it('lists finished workouts newest first within a range', () => {
    const bench = makeExercise(ctx, 'Bench Press');
    logWorkout('Monday', bench.id, [[100, 5]]);
    ctx.advance(DAY);
    logWorkout('Tuesday', bench.id, [[100, 5]]);
    ctx.advance(DAY);
    startWorkout(ctx, { name: 'In progress' });

    expect(listFinishedWorkouts(ctx.db).map((workout) => workout.name)).toEqual([
      'Tuesday',
      'Monday',
    ]);
    expect(
      listFinishedWorkouts(ctx.db, { from: TEST_START_TIME + DAY }).map((workout) => workout.name),
    ).toEqual(['Tuesday']);
    expect(
      listFinishedWorkouts(ctx.db, { to: TEST_START_TIME + DAY }).map((workout) => workout.name),
    ).toEqual(['Monday']);
  });

  it('returns the history of one exercise from finished workouts only', () => {
    const bench = makeExercise(ctx, 'Bench Press');
    const squat = makeExercise(ctx, 'Squat');
    logWorkout('Week 1', bench.id, [
      [100, 5],
      [100, 4],
    ]);
    ctx.advance(DAY);
    logWorkout('Legs', squat.id, [[140, 3]]);
    ctx.advance(DAY);
    const week2 = logWorkout('Week 2', bench.id, [[102.5, 5]]);
    const active = startWorkout(ctx, { name: 'Today' });
    addWorkoutSet(ctx, addWorkoutExercise(ctx, active.id, bench.id).id, { weightKg: 200, reps: 1 });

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
    const workout = startWorkout(ctx, { name: 'Cardio' });
    const entry = addWorkoutExercise(ctx, workout.id, run.id, { restSeconds: 60 });
    addWorkoutSet(ctx, entry.id, { durationS: 1500, distanceM: 5000 });
    finishWorkout(ctx, workout.id);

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
    const workout = startWorkout(ctx, { name: 'Legs' });
    const first = addWorkoutExercise(ctx, workout.id, squat.id);
    addWorkoutSet(ctx, first.id, { setType: 'warmup', weightKg: 60, reps: 8 });
    addWorkoutSet(ctx, first.id, { weightKg: 100, reps: 5, rpe: 8, completedAt: ctx.now() });
    addWorkoutSet(ctx, first.id, { setType: 'failure', weightKg: 100, reps: 4 });
    const second = addWorkoutExercise(ctx, workout.id, curl.id, { supersetGroup: 1 });
    addWorkoutSet(ctx, second.id, { setType: 'drop', weightKg: 30, reps: 12 });
    addWorkoutExercise(ctx, workout.id, raise.id, { supersetGroup: 1 });
    finishWorkout(ctx, workout.id);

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
