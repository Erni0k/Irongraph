import type { ExerciseType } from './exerciseCatalog';
import { isDone, type SetValues } from './workoutContent';

type StatSet = Pick<SetValues, 'setType' | 'weightKg' | 'reps' | 'completedAt'>;

/** Working sets count towards volume, records and sets per muscle (SPEC §9). */
export const isWorkingSet = (set: Pick<SetValues, 'setType' | 'completedAt'>): boolean =>
  isDone(set) && set.setType !== 'warmup';

/** Exercises measured by time or distance have no volume and no records (SPEC §9). */
export const LIFT_TYPES: readonly ExerciseType[] = ['weight_reps', 'bodyweight_reps'];

/** What volume and records are made of: a weight moved for a number of reps. */
export type Lift = { weightKg: number; reps: number };

type LiftSet = Pick<StatSet, 'weightKg' | 'reps'>;

/**
 * The lift a set stands for; null when a value is missing or the exercise is measured otherwise.
 * Body-weight sets count their added load: 0 without any, negative for assistance.
 */
export function liftOf(type: ExerciseType, { weightKg, reps }: LiftSet): Lift | null {
  const load = type === 'bodyweight_reps' ? (weightKg ?? 0) : weightKg;
  return LIFT_TYPES.includes(type) && load !== null && reps !== null
    ? { weightKg: load, reps }
    : null;
}

/** The lifts among `sets`, in order. */
export const liftsOf = (type: ExerciseType, sets: readonly LiftSet[]): Lift[] =>
  sets.map((set) => liftOf(type, set)).filter((lift) => lift !== null);

/** Weight × reps in kilograms. Assistance gives 0 (SPEC §9). */
export const liftVolumeKg = ({ weightKg, reps }: Lift): number => Math.max(0, weightKg) * reps;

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
    const working = sets.filter(isWorkingSet);
    totals.workingSets += working.length;
    for (const lift of liftsOf(type, working)) {
      totals.volumeKg += liftVolumeKg(lift);
    }
  }
  return totals;
}
