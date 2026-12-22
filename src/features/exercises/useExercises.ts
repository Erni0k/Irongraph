import { data } from '@/db/client';
import {
  getExercise,
  isExerciseInUse,
  listExercises,
  listRecentExercises,
  type Exercise,
} from '@/db/repositories/exercises';
import { exercises, planExercises, workoutExercises, workouts } from '@/db/schema';
import { useLiveRead } from '@/db/useLiveRead';

const EXERCISE_TABLES = [exercises];
const RECENT_TABLES = [exercises, workoutExercises, workouts];
const USAGE_TABLES = [workoutExercises, planExercises];

/** How many recently used exercises the picker shows above the full list. */
const RECENT_LIMIT = 8;

/** Every exercise, archived ones included, sorted by name; live. */
export function useAllExercises(): Exercise[] {
  return useLiveRead(() => listExercises(data.db, { includeArchived: true }), EXERCISE_TABLES, []);
}

/** Every exercise by id, archived ones included: what plans and workouts refer to. Live. */
export function useExerciseMap(): ReadonlyMap<string, Exercise> {
  return new Map(useAllExercises().map((exercise) => [exercise.id, exercise]));
}

/** Unarchived exercises only, sorted by name; what pickers offer. Live. */
export function useActiveExercises(): Exercise[] {
  return useLiveRead(() => listExercises(data.db), EXERCISE_TABLES, []);
}

export function useExercise(id: string): Exercise | null {
  return useLiveRead(() => getExercise(data.db, id), EXERCISE_TABLES, [id]);
}

export function useRecentExercises(): Exercise[] {
  return useLiveRead(() => listRecentExercises(data.db, RECENT_LIMIT), RECENT_TABLES, []);
}

/** Whether a workout or plan uses the exercise, which decides archive versus delete. */
export function useExerciseInUse(id: string): boolean {
  return useLiveRead(() => isExerciseInUse(data.db, id), USAGE_TABLES, [id]);
}
