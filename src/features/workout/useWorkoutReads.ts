import { data } from '@/db/client';
import {
  getFinishedWorkout,
  type FinishedWorkoutDetail,
  type WorkoutSet,
} from '@/db/repositories/workouts';
import { exercises, workoutExercises, workouts, workoutSets } from '@/db/schema';
import { useLiveRead } from '@/db/useLiveRead';

import { previousSets } from './exerciseReads';

// Previous results come from finished workouts, and every change to one touches `workouts` (see
// `saveWorkoutContent`). Watching sets as well would re-read them on every number typed;
// typing the workout note does, at the cost of one indexed query per exercise.
const PREVIOUS_TABLES = [workouts];
const DETAIL_TABLES = [workouts, workoutExercises, workoutSets, exercises];

export function usePreviousSets(exerciseId: string): readonly WorkoutSet[] {
  return useLiveRead(() => previousSets(data.db, exerciseId), PREVIOUS_TABLES, [exerciseId]);
}

export function useFinishedWorkout(id: string): FinishedWorkoutDetail | null {
  return useLiveRead(() => getFinishedWorkout(data.db, id), DETAIL_TABLES, [id]);
}
