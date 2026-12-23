import { data } from '@/db/client';
import { workoutsToImport } from '@/db/importWorkouts';
import type { Exercise } from '@/db/repositories/exercises';
import { getImportMappings } from '@/db/repositories/importMappings';
import { importExerciseMappings, workouts as workoutsTable } from '@/db/schema';
import { useLiveRead } from '@/db/useLiveRead';
import { useActiveExercises, useExerciseMap } from '@/features/exercises/useExercises';
import { createExerciseMatcher } from '@/lib/exerciseMatching';
import { HEVY_ALIASES } from '@/lib/hevyAliases';
import { reviewNames, type NameReview } from '@/lib/importReview';
import type { ImportedWorkout } from '@/lib/workoutImport';

const MAPPING_TABLES = [importExerciseMappings];
const WORKOUT_TABLES = [workoutsTable];

export type ExerciseReview = NameReview<Exercise>;

/** The workouts of a file that are new, and what their exercises stand for; live. */
export function useImportReview(workouts: readonly ImportedWorkout[]): {
  pending: ImportedWorkout[];
  names: ExerciseReview[];
} {
  const exercises = useExerciseMap();
  const match = createExerciseMatcher(useActiveExercises(), HEVY_ALIASES);
  const remembered = useLiveRead(() => getImportMappings(data.db, 'hevy'), MAPPING_TABLES, []);
  const pending = useLiveRead(() => workoutsToImport(data.db, workouts), WORKOUT_TABLES, [
    workouts,
  ]);
  return { pending, names: reviewNames(pending, { exercises, remembered, match }) };
}
