import { openSetCounts } from './finishWorkout';
import { newSet, type LoggedExercise } from './workoutContent';

const exercise = (id: string, sets: LoggedExercise['sets']): LoggedExercise => ({
  id,
  exerciseId: id,
  supersetGroup: null,
  restSeconds: null,
  note: null,
  sets,
});

describe('openSetCounts', () => {
  it('counts what is not ticked off, with warm-ups apart', () => {
    const content = [
      exercise('squat', [
        newSet('a', { setType: 'warmup', completedAt: 1 }),
        newSet('b', { setType: 'warmup' }),
        newSet('c', { completedAt: 2 }),
        newSet('d', { setType: 'drop' }),
      ]),
      exercise('press', [newSet('e'), newSet('f', { setType: 'failure' })]),
    ];
    expect(openSetCounts(content)).toEqual({ working: 3, warmup: 1 });
    expect(openSetCounts([])).toEqual({ working: 0, warmup: 0 });
  });
});
