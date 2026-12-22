import { newSet } from './workoutContent';
import { isWorkingSet, liftOf, liftsOf, liftVolumeKg, workoutTotals } from './workoutStats';

describe('isWorkingSet', () => {
  it('counts done sets of every type except warm-ups', () => {
    const types = ['normal', 'warmup', 'drop', 'failure'] as const;
    expect(types.map((setType) => isWorkingSet({ setType, completedAt: 1 }))).toEqual([
      true,
      false,
      true,
      true,
    ]);
    expect(isWorkingSet({ setType: 'normal', completedAt: null })).toBe(false);
  });
});

describe('liftOf', () => {
  it('takes the weight and reps of a set', () => {
    expect(liftOf('weight_reps', { weightKg: 102.5, reps: 4 })).toEqual({
      weightKg: 102.5,
      reps: 4,
    });
  });

  it('counts the added load of body-weight sets: none is 0, assistance is negative', () => {
    const loads = [10, null, -20].map(
      (weightKg) => liftOf('bodyweight_reps', { weightKg, reps: 8 })?.weightKg,
    );
    expect(loads).toEqual([10, 0, -20]);
  });

  it('needs every value', () => {
    expect(liftOf('weight_reps', { weightKg: null, reps: 8 })).toBeNull();
    expect(liftOf('weight_reps', { weightKg: 100, reps: null })).toBeNull();
    expect(liftOf('bodyweight_reps', { weightKg: null, reps: null })).toBeNull();
  });

  it('is nothing for time and distance, whatever an earlier type left behind', () => {
    expect(liftsOf('duration', [{ weightKg: 10, reps: 1 }])).toEqual([]);
    expect(liftsOf('distance_duration', [{ weightKg: 10, reps: 1 }])).toEqual([]);
  });
});

describe('liftVolumeKg', () => {
  it('multiplies weight by reps, and gives 0 for assistance', () => {
    expect(liftVolumeKg({ weightKg: 102.5, reps: 4 })).toBe(410);
    expect(liftVolumeKg({ weightKg: 0, reps: 8 })).toBe(0);
    expect(liftVolumeKg({ weightKg: -20, reps: 8 })).toBe(0);
  });
});

describe('workoutTotals', () => {
  it('adds up working sets only', () => {
    expect(
      workoutTotals([
        {
          type: 'weight_reps',
          sets: [
            newSet('a', { setType: 'warmup', weightKg: 60, reps: 10, completedAt: 1 }),
            newSet('b', { weightKg: 100, reps: 5, completedAt: 1 }),
            newSet('c', { weightKg: 100, reps: 5 }),
          ],
        },
        { type: 'duration', sets: [newSet('d', { durationS: 60, completedAt: 1 })] },
      ]),
    ).toEqual({ volumeKg: 500, workingSets: 2 });
    expect(workoutTotals([])).toEqual({ volumeKg: 0, workingSets: 0 });
  });
});
