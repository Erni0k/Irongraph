import type { ExerciseType, SetType } from './exerciseCatalog';
import { completeSets, matchPrevious, type PreviousSet } from './setLogging';
import { newSet, type LoggedSet, type SetValues } from './workoutContent';

const done = (setType: SetType, weightKg: number, reps: number): PreviousSet =>
  newSet('previous', { setType, weightKg, reps, completedAt: 1 });

describe('matchPrevious', () => {
  const match = (types: SetType[], previous: PreviousSet[]) =>
    matchPrevious(
      types.map((setType) => ({ setType })),
      previous,
    ).map((set) => set?.weightKg ?? null);

  it('matches working sets by their order, whatever warm-ups there are', () => {
    const previous = [done('warmup', 40, 10), done('normal', 100, 5), done('drop', 80, 8)];
    expect(match(['normal', 'normal', 'normal'], previous)).toEqual([100, 80, null]);
    expect(match(['warmup', 'warmup', 'failure', 'normal'], previous)).toEqual([40, null, 100, 80]);
  });

  it('skips sets that were not done', () => {
    const open = newSet('open', { weightKg: 90, reps: 5 });
    expect(match(['normal', 'normal'], [open, done('normal', 100, 5)])).toEqual([100, null]);
  });

  it('has nothing for an exercise done for the first time', () => {
    expect(match(['normal'], [])).toEqual([null]);
  });
});

describe('completeSets', () => {
  const complete = (set: LoggedSet, type: ExerciseType, previous: PreviousSet[] = []) =>
    completeSets([set], { type, previous }, 7)[0];
  const missing = (values: Partial<SetValues>, type: ExerciseType) => {
    const completion = complete(newSet('a', values), type);
    return completion?.done === false ? completion.missing : null;
  };

  it('keeps typed values and fills empty ones from the previous result', () => {
    const set = newSet('a', { weightKg: 102.5 });
    expect(complete(set, 'weight_reps', [done('normal', 100, 5)])).toEqual({
      done: true,
      set: newSet('a', { weightKg: 102.5, reps: 5, completedAt: 7 }),
    });
  });

  it('tells which required value is missing', () => {
    expect(missing({ weightKg: 100 }, 'weight_reps')).toBe('reps');
    expect(missing({ reps: 5 }, 'weight_reps')).toBe('weight');
  });

  it('needs only reps for body-weight sets and only time for distance', () => {
    expect(missing({ reps: 8 }, 'bodyweight_reps')).toBeNull();
    expect(missing({ durationS: 600 }, 'distance_duration')).toBeNull();
    expect(missing({ distanceM: 600 }, 'distance_duration')).toBe('duration');
    expect(missing({}, 'duration')).toBe('duration');
  });

  it('leaves a done set alone, unless a value it needs was cleared', () => {
    const previous = [done('normal', 10, 6)];
    const plain = newSet('a', { reps: 8, completedAt: 3 });
    expect(complete(plain, 'bodyweight_reps', previous)).toEqual({ done: true, set: plain });
    const cleared = newSet('a', { weightKg: 20, completedAt: 3 });
    expect(complete(cleared, 'bodyweight_reps', previous)).toEqual({
      done: true,
      set: newSet('a', { weightKg: 20, reps: 6, completedAt: 3 }),
    });
    expect(complete(cleared, 'bodyweight_reps')).toEqual({ done: false, missing: 'reps' });
  });
});
