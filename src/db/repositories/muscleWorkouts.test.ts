import { dayOf } from '@/lib/calendar';
import { muscleTimeline, setsPerMuscle, setsPerMuscleGroup } from '@/lib/muscleStats';

import { logWorkout, makeExercise, makeLoggedExercise } from '../testing/fixtures';
import { seedSyntheticHistory, SYNTHETIC_TOTALS } from '../testing/syntheticHistory';
import { createTestContext, TEST_START_TIME, type TestContext } from '../testing/testDatabase';
import { updateExercise } from './exercises';
import { listMuscleWorkouts } from './muscleWorkouts';
import { startWorkout, updateWorkout } from './workouts';

const DAY = 24 * 60 * 60 * 1000;

let ctx: TestContext;

beforeEach(() => {
  ctx = createTestContext();
});

afterEach(() => {
  ctx.close();
});

const done = (count: number) =>
  Array.from({ length: count }, () => ({ weightKg: 50, reps: 5, completedAt: 1 }));

describe('listMuscleWorkouts', () => {
  it('counts the working sets of each exercise in finished workouts, oldest first', () => {
    const bench = makeExercise(ctx, 'Bench');
    const plank = makeExercise(ctx, 'Plank', 'duration');
    updateExercise(ctx, plank.id, { primaryMuscles: ['abdominals'], secondaryMuscles: [] });
    ctx.advance(DAY);
    logWorkout(ctx, 'Later', [
      makeLoggedExercise(ctx, plank.id, { sets: [{ durationS: 60, completedAt: 1 }] }),
    ]);
    const first = logWorkout(ctx, 'First', [
      makeLoggedExercise(ctx, bench.id, {
        sets: [
          { weightKg: 20, reps: 10, setType: 'warmup', completedAt: 1 },
          ...done(2),
          { weightKg: 50, reps: 5 },
          { weightKg: 40, reps: 9, setType: 'drop', completedAt: 1 },
        ],
      }),
      // The same exercise again still adds up.
      makeLoggedExercise(ctx, bench.id, { sets: done(1) }),
    ]);
    updateWorkout(ctx, first.id, { startedAt: TEST_START_TIME });
    startWorkout(ctx, { name: 'In progress' });

    const workouts = listMuscleWorkouts(ctx.db);
    expect(workouts).toEqual([
      {
        day: dayOf(TEST_START_TIME),
        exercises: [
          { muscles: { primaryMuscles: ['chest'], secondaryMuscles: ['triceps'] }, workingSets: 4 },
        ],
      },
      {
        day: dayOf(TEST_START_TIME + DAY),
        exercises: [
          { muscles: { primaryMuscles: ['abdominals'], secondaryMuscles: [] }, workingSets: 1 },
        ],
      },
    ]);
    expect(setsPerMuscle(workouts)).toMatchObject({ chest: 4, triceps: 2, abdominals: 1 });
  });

  it('keeps workouts without a working set or without exercises', () => {
    const bench = makeExercise(ctx, 'Bench');
    logWorkout(ctx, 'Empty', []);
    ctx.advance(DAY);
    logWorkout(ctx, 'Warm-up only', [
      makeLoggedExercise(ctx, bench.id, {
        sets: [{ weightKg: 20, reps: 10, setType: 'warmup', completedAt: 1 }],
      }),
    ]);
    const workouts = listMuscleWorkouts(ctx.db);
    expect(workouts).toHaveLength(2);
    expect(setsPerMuscle(workouts).chest).toBe(0);
  });

  it('reads and adds up three years of daily workouts in no time', () => {
    const count = 3 * 365;
    seedSyntheticHistory(ctx, count);
    const today = dayOf(ctx.now());
    const start = performance.now();
    const workouts = listMuscleWorkouts(ctx.db);
    const sets = setsPerMuscle(workouts);
    const timeline = muscleTimeline(workouts, workouts[0]!.day, today);
    const groups = setsPerMuscleGroup(workouts);
    const elapsed = performance.now() - start;

    const total = count * SYNTHETIC_TOTALS.workingSets;
    expect(workouts).toHaveLength(count);
    expect(sets).toMatchObject({ chest: total, triceps: total / 2 });
    expect(groups).toMatchObject({ chest: total, arms: total / 2 });
    expect(timeline.periods.reduce((sum, { chest }) => sum + chest, 0)).toBe(total);
    // Tens of milliseconds on a PC; the limit leaves room for a busy one.
    expect(elapsed).toBeLessThan(1000);
  });
});
