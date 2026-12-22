import type { ExerciseType } from './exerciseCatalog';
import { isDone, type SetValues } from './workoutContent';

type StatSet = Pick<SetValues, 'setType' | 'weightKg' | 'reps' | 'completedAt'>;

/** Working sets count towards volume, records and sets per muscle (SPEC §9). */
export const isWorkingSet = (set: Pick<SetValues, 'setType' | 'completedAt'>): boolean =>
  isDone(set) && set.setType !== 'warmup';

/**
 * Weight × reps in kilograms. Body-weight sets count only their added load, so assistance gives
 * 0, and exercises measured by time or distance have no volume (SPEC §9).
 */
export function setVolumeKg(type: ExerciseType, set: Pick<StatSet, 'weightKg' | 'reps'>): number {
  switch (type) {
    case 'weight_reps':
    case 'bodyweight_reps':
      return Math.max(0, set.weightKg ?? 0) * (set.reps ?? 0);
    case 'duration':
    case 'distance_duration':
      return 0;
  }
}

export type WorkoutTotals = {
  volumeKg: number;
  workingSets: number;
};

/** Volume and number of working sets of a workout, or of any other list of exercises. */
export function workoutTotals(
  exercises: readonly { type: ExerciseType; sets: readonly StatSet[] }[],
): WorkoutTotals {
  const totals: WorkoutTotals = { volumeKg: 0, workingSets: 0 };
  for (const { type, sets } of exercises) {
    for (const set of sets.filter(isWorkingSet)) {
      totals.volumeKg += setVolumeKg(type, set);
      totals.workingSets += 1;
    }
  }
  return totals;
}
