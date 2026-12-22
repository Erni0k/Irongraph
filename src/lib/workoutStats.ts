import type { ExerciseType } from './exerciseCatalog';
import { isDone, type SetValues } from './workoutContent';

type StatSet = Pick<SetValues, 'setType' | 'weightKg' | 'reps' | 'completedAt'>;

/** Working sets count towards volume, records and sets per muscle (SPEC §9). */
export const isWorkingSet = (set: Pick<SetValues, 'setType' | 'completedAt'>): boolean =>
  isDone(set) && set.setType !== 'warmup';

/** Exercises measured by time or distance have no volume (SPEC §9). */
export const VOLUME_TYPES: readonly ExerciseType[] = ['weight_reps', 'bodyweight_reps'];

/**
 * Weight × reps in kilograms. Body-weight sets count only their added load, so assistance gives
 * 0 (SPEC §9).
 */
export const setVolumeKg = (type: ExerciseType, set: Pick<StatSet, 'weightKg' | 'reps'>): number =>
  VOLUME_TYPES.includes(type) ? Math.max(0, set.weightKg ?? 0) * (set.reps ?? 0) : 0;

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
