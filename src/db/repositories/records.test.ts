import type { ExerciseType } from '@/lib/exerciseCatalog';
import { exerciseStats } from '@/lib/exerciseStats';
import { newRecords, repRecords, setBests } from '@/lib/records';
import { newSet, updateSet } from '@/lib/workoutContent';
import { isWorkingSet, liftsOf } from '@/lib/workoutStats';

import { logWorkout, makeExercise, makeLoggedExercise } from '../testing/fixtures';
import { seedSyntheticHistory } from '../testing/syntheticHistory';
import { createTestContext, TEST_START_TIME, type TestContext } from '../testing/testDatabase';
import { workoutContent } from './contentMapping';
import { updateExercise, type Exercise } from './exercises';
import { listSetRecords, listTopLifts, listWorkoutRecords } from './records';
import {
  deleteWorkout,
  getFinishedWorkout,
  listExerciseHistory,
  saveWorkoutContent,
  updateWorkout,
  type Workout,
} from './workouts';

const DAY = 24 * 60 * 60 * 1000;

let ctx: TestContext;

beforeEach(() => {
  ctx = createTestContext();
});

afterEach(() => {
  ctx.close();
});

type SetRow = [weightKg: number | null, reps: number];

const entryOf = (exercise: Exercise, sets: readonly SetRow[]) =>
  makeLoggedExercise(ctx, exercise.id, {
    sets: sets.map(([weightKg, reps]) => ({ weightKg, reps, completedAt: ctx.now() })),
  });

/** Logs a workout with one exercise and the given done sets, a day after the last one. */
function log(exercise: Exercise, ...sets: SetRow[]): Workout {
  ctx.advance(DAY);
  return logWorkout(ctx, 'Workout', [entryOf(exercise, sets)]);
}

/** The records of a finished workout: "Bench: heaviest_weight 105". */
const recordsOf = ({ id }: Workout) =>
  listWorkoutRecords(ctx.db, getFinishedWorkout(ctx.db, id)!, 'epley').flatMap(
    ({ exercise, records }) =>
      records.map(({ kind, value }) => `${exercise.name}: ${kind} ${+value.toFixed(1)}`),
  );

describe('listTopLifts', () => {
  const TYPES: ExerciseType[] = ['weight_reps', 'bodyweight_reps'];

  it.each(TYPES)('leaves out only sets that hold no record (%s)', (type) => {
    const exercise = makeExercise(ctx, 'Exercise', type);
    log(exercise, [100, 5], [100, 5], [95, 5], [110, 3], [null, 12]);
    log(exercise, [-20, 12], [-10, 6], [null, 6], [60, 15], [0, 20]);

    const all = listExerciseHistory(ctx.db, exercise.id).flatMap(({ sets }) =>
      liftsOf(type, sets.filter(isWorkingSet)),
    );
    const top = listTopLifts(ctx.db, exercise, ctx.now());
    expect(top.length).toBeLessThan(all.length);
    expect(setBests(top, 'epley')).toEqual(setBests(all, 'epley'));
    expect(repRecords(top)).toEqual(repRecords(all));
  });

  it('takes working sets of the exercise from earlier workouts only', () => {
    const bench = makeExercise(ctx, 'Bench');
    log(bench, [80, 5]);
    log(makeExercise(ctx, 'Squat'), [140, 5]);
    logWorkout(ctx, 'Warm-up', [
      makeLoggedExercise(ctx, bench.id, {
        sets: [
          { weightKg: 90, reps: 5, setType: 'warmup', completedAt: 1 },
          { weightKg: 90, reps: 5 },
        ],
      }),
    ]);
    const later = log(bench, [100, 5]);
    expect(listTopLifts(ctx.db, bench, later.startedAt)).toEqual([{ weightKg: 80, reps: 5 }]);
  });
});

describe('listWorkoutRecords', () => {
  it('compares each exercise with the workouts before, not after', () => {
    const bench = makeExercise(ctx, 'Bench');
    const squat = makeExercise(ctx, 'Squat');
    const first = log(bench, [100, 5]);
    const second = logWorkout(ctx, 'Both', [
      entryOf(squat, [[140, 5]]),
      entryOf(bench, [[100, 3]]),
      // Again at the end: still one exercise with one list of records.
      entryOf(bench, [[102.5, 4]]),
    ]);
    log(bench, [200, 5]);
    expect(recordsOf(first)).toEqual([]);
    expect(recordsOf(second)).toEqual(['Bench: heaviest_weight 102.5', 'Bench: rep_record 102.5']);
  });

  it('follows edits and removals of other workouts', () => {
    const bench = makeExercise(ctx, 'Bench');
    log(bench, [80, 5]);
    const middle = log(bench, [110, 5]);
    const last = log(bench, [100, 5]);
    expect(recordsOf(last)).toEqual([]);

    const stored = workoutContent(getFinishedWorkout(ctx.db, middle.id)!);
    const edited = updateSet(stored, stored[0]!.sets[0]!.id, { weightKg: 90 });
    saveWorkoutContent(ctx, middle.id, stored, edited);
    expect(recordsOf(last)).toContain('Bench: heaviest_weight 100');

    updateWorkout(ctx, last.id, { startedAt: TEST_START_TIME });
    expect(recordsOf(last)).toEqual([]);
    expect(recordsOf(middle)).toEqual([]);

    deleteWorkout(ctx, last.id);
    expect(recordsOf(middle)).toContain('Bench: heaviest_weight 90');
  });

  it('follows the type of the exercise', () => {
    const dip = makeExercise(ctx, 'Dip', 'bodyweight_reps');
    log(dip, [null, 8]);
    const workout = log(dip, [10, 8]);
    expect(recordsOf(workout)).toContain('Dip: heaviest_weight 10');
    updateExercise(ctx, dip.id, { type: 'duration' });
    expect(recordsOf(workout)).toEqual([]);
  });
});

describe('listSetRecords', () => {
  it('compares a set with earlier workouts and the other done sets', () => {
    const bench = makeExercise(ctx, 'Bench');
    log(bench, [100, 5]);
    const sets = [
      newSet('warm-up', { weightKg: 120, reps: 5, completedAt: 1, setType: 'warmup' }),
      newSet('first', { weightKg: 105, reps: 5, completedAt: 1 }),
      newSet('same', { weightKg: 105, reps: 5, completedAt: 1 }),
      newSet('open', { weightKg: 110, reps: 5 }),
    ];
    const kindsOf = (setId: string, count: number) =>
      listSetRecords(
        ctx.db,
        {
          startedAt: ctx.now(),
          exercises: [{ ...makeLoggedExercise(ctx, bench.id), sets: sets.slice(0, count) }],
        },
        bench,
        setId,
        'epley',
      ).map(({ kind }) => kind);

    expect(kindsOf('warm-up', 1)).toEqual([]);
    expect(kindsOf('first', 2)).toEqual(['heaviest_weight', 'e1rm', 'set_volume', 'rep_record']);
    expect(kindsOf('same', 3)).toEqual([]);
    expect(kindsOf('open', 4)).toEqual([]);
  });
});

describe('with three years of daily workouts', () => {
  const WORKOUTS = 3 * 365;

  /** How long `work` takes, in milliseconds. */
  function timed(work: () => void) {
    const start = performance.now();
    work();
    return performance.now() - start;
  }

  // Everything here takes a few milliseconds on a PC; the limits leave room for a busy one.
  it('has the records of a set and of a workout in no time', () => {
    const exercises = seedSyntheticHistory(ctx, WORKOUTS);
    const workout = getFinishedWorkout(ctx.db, 'workout-0')!;
    const topLifts = listTopLifts(ctx.db, exercises[0]!, ctx.now());
    expect(topLifts).toEqual([{ weightKg: 100, reps: 5 }]);
    expect(newRecords(topLifts, [{ weightKg: 101, reps: 5 }], 'epley')).toHaveLength(4);
    expect(timed(() => listTopLifts(ctx.db, exercises[0]!, ctx.now()))).toBeLessThan(200);
    expect(timed(() => listWorkoutRecords(ctx.db, workout, 'epley'))).toBeLessThan(500);
  });

  it('reads the history of an exercise and works out its statistics in no time', () => {
    const [exercise] = seedSyntheticHistory(ctx, WORKOUTS);
    const elapsed = timed(() => {
      const history = listExerciseHistory(ctx.db, exercise!.id);
      expect(exerciseStats(history, 'weight_reps', 'epley').sessions).toHaveLength(WORKOUTS);
    });
    expect(elapsed).toBeLessThan(1000);
  });
});
