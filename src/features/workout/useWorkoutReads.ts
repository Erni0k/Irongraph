import { data } from '@/db/client';
import {
  getPreviousPerformance,
  getFinishedWorkout,
  type FinishedWorkoutDetail,
  type WorkoutSet,
} from '@/db/repositories/workouts';
import { exercises, workoutExercises, workouts, workoutSets } from '@/db/schema';
import { useLiveRead } from '@/db/useLiveRead';

// Previous results come from finished workouts, and every change to one touches `workouts` (see
// `saveWorkoutContent`). Watching sets as well would re-read them on every number typed;
// typing the workout note does, at the cost of one indexed query per exercise.
const PREVIOUS_TABLES = [workouts];
const DETAIL_TABLES = [workouts, workoutExercises, workoutSets, exercises];

/** The sets of the last finished workout with the exercise; empty for the first time. */
export function usePreviousSets(exerciseId: string): readonly WorkoutSet[] {
  return useLiveRead(
    () => getPreviousPerformance(data.db, exerciseId)?.sets ?? [],
    PREVIOUS_TABLES,
    [exerciseId],
  );
}

export function useFinishedWorkout(id: string): FinishedWorkoutDetail | null {
  return useLiveRead(() => getFinishedWorkout(data.db, id), DETAIL_TABLES, [id]);
}
