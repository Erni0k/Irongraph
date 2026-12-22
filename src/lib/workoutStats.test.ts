import { newSet } from './workoutContent';
import { isWorkingSet, setVolumeKg, workoutTotals } from './workoutStats';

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

describe('setVolumeKg', () => {
  it('multiplies weight by reps', () => {
    expect(setVolumeKg('weight_reps', { weightKg: 102.5, reps: 4 })).toBe(410);
    expect(setVolumeKg('weight_reps', { weightKg: 100, reps: null })).toBe(0);
  });

  it('counts only added load for body-weight sets', () => {
    expect(setVolumeKg('bodyweight_reps', { weightKg: 10, reps: 8 })).toBe(80);
    expect(setVolumeKg('bodyweight_reps', { weightKg: null, reps: 8 })).toBe(0);
    expect(setVolumeKg('bodyweight_reps', { weightKg: -20, reps: 8 })).toBe(0);
  });

  it('is zero for time and distance', () => {
    expect(setVolumeKg('duration', { weightKg: 10, reps: 1 })).toBe(0);
    expect(setVolumeKg('distance_duration', { weightKg: 10, reps: 1 })).toBe(0);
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
