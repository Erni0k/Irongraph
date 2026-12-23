import { updateExercise } from '@/db/repositories/exercises';
import { setSetting } from '@/db/repositories/settings';
import { makeExercise, makeLoggedExercise } from '@/db/testing/fixtures';
import { createTestContext, type TestContext } from '@/db/testing/testDatabase';
import { newSet, type WorkoutContent } from '@/lib/workoutContent';

import { notificationContent } from './notificationContent';

let ctx: TestContext;

beforeEach(() => {
  ctx = createTestContext();
});

afterEach(() => {
  ctx.close();
});

const contentOf = (exercises: WorkoutContent) =>
  notificationContent(ctx.db, { name: 'Push day', exercises });

/** A bench press with one done set and one of these values. */
const benchPress = (values: Parameters<typeof newSet>[1]) => {
  const bench = makeExercise(ctx, 'Bench Press');
  const sets = [newSet('b1', { weightKg: 66, reps: 8, completedAt: 1 }), newSet('b2', values)];
  return { bench, exercises: [{ ...makeLoggedExercise(ctx, bench.id), sets }] };
};

describe('notificationContent', () => {
  it('shows the next set, which can be ticked off', () => {
    const { exercises } = benchPress({ weightKg: 66, reps: 8 });
    expect(contentOf(exercises)).toMatchObject({
      title: 'Bench Press',
      text: 'Set 2/2 · 66 kg × 8 reps',
      restText: 'Next: Set 2/2 · 66 kg × 8 reps',
      setId: 'b2',
    });
  });

  it('follows the unit and the name of the exercise', () => {
    const { bench, exercises } = benchPress({ weightKg: 45.359237, reps: 1 });
    setSetting(ctx, 'weightUnit', 'lbs');
    updateExercise(ctx, bench.id, { name: 'Flat Bench' });
    expect(contentOf(exercises)).toMatchObject({
      title: 'Flat Bench',
      text: 'Set 2/2 · 100 lbs × 1 rep',
    });
  });

  it('names sets without a number by their type', () => {
    const { exercises } = benchPress({ setType: 'drop', weightKg: 40, reps: 12 });
    expect(contentOf(exercises).text).toBe('Drop set · 40 kg × 12 reps');
  });

  it('offers no tick for a set that still needs values', () => {
    const { exercises } = benchPress({});
    expect(contentOf(exercises)).toMatchObject({ text: 'Set 2/2', setId: null });
  });

  it('falls back to the workout when no set is left, or none was added', () => {
    const { exercises } = benchPress({ weightKg: 66, reps: 8, completedAt: 2 });
    expect(contentOf(exercises)).toMatchObject({
      title: 'Push day',
      text: 'All sets done',
      setId: null,
    });
    expect(contentOf([])).toMatchObject({ title: 'Push day', text: 'In progress', setId: null });
  });
});
