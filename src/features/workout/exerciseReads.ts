import type { Db } from '@/db/database';
import { getExercise, type Exercise } from '@/db/repositories/exercises';
import { getPreviousPerformance, type WorkoutSet } from '@/db/repositories/workouts';
import type { LoggingContext } from '@/lib/setLogging';
import type { LoggedExercise } from '@/lib/workoutContent';

// Never missing: workouts reference exercises with ON DELETE RESTRICT.
export const exerciseOf = (db: Db, entry: LoggedExercise): Exercise =>
  getExercise(db, entry.exerciseId)!;

/** The sets of the last finished workout with the exercise; empty for the first time. */
export const previousSets = (db: Db, exerciseId: string): readonly WorkoutSet[] =>
  getPreviousPerformance(db, exerciseId)?.sets ?? [];

export const loggingContext = (db: Db, { id, type }: Exercise): LoggingContext => ({
  type,
  previous: previousSets(db, id),
});
