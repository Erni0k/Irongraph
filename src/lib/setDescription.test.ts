import { describeSet } from './setDescription';
import type { LoggingContext } from './setLogging';
import { newSet, type LoggedExercise, type LoggedSet } from './workoutContent';

const entry = (id: string, ...sets: LoggedSet[]): LoggedExercise => ({
  id,
  exerciseId: id,
  supersetGroup: null,
  restSeconds: null,
  note: null,
  sets,
});

const context = (...previous: LoggedSet[]): LoggingContext => ({ type: 'weight_reps', previous });
const done = { completedAt: 1 };

describe('describeSet', () => {
  it('numbers the set among the numbered ones, as the workout screen does', () => {
    const squat = entry(
      'squat',
      newSet('w', { setType: 'warmup' }),
      newSet('s1'),
      newSet('s2', { weightKg: 100, reps: 5 }),
    );
    expect(describeSet(squat, 2, context())).toMatchObject({
      set: { id: 's2', weightKg: 100, reps: 5 },
      label: { kind: 'number', number: 2 },
      numberedSets: 2,
      ready: true,
    });
    expect(describeSet(squat, 0, context()).label).toEqual({ kind: 'type', type: 'warmup' });
  });

  it('takes empty values from the previous result, keeping those that were typed', () => {
    const previous = newSet('old', { weightKg: 90, reps: 8, ...done });
    const squat = entry('squat', newSet('s1', { weightKg: 95 }));
    expect(describeSet(squat, 0, context(previous))).toMatchObject({
      set: { weightKg: 95, reps: 8, completedAt: null },
      ready: true,
    });
  });

  it('is not ready while a value is missing', () => {
    const squat = entry('squat', newSet('s1', { weightKg: 95 }));
    expect(describeSet(squat, 0, context()).ready).toBe(false);
  });
});
