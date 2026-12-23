import { and, asc, count, eq, inArray } from 'drizzle-orm';

import { dayOf } from '@/lib/calendar';
import type { ExerciseMuscles, MuscleWork, MuscleWorkout } from '@/lib/muscleStats';

import type { Db } from '../database';
import { exercises, workoutExercises, workouts, workoutSets } from '../schema';
import { workingSets } from './workouts';

/**
 * Every finished workout with the muscles it trained, oldest first: the source of all muscle
 * statistics. SQLite counts the sets, as loading each one ever logged would be slow.
 */
export function listMuscleWorkouts(db: Db): MuscleWorkout[] {
  // Read once per exercise, not joined to every row: parsing the lists takes longer than the rest.
  const used = db.select({ id: workoutExercises.exerciseId }).from(workoutExercises);
  const muscles = new Map<string, ExerciseMuscles>(
    db
      .select({
        id: exercises.id,
        primaryMuscles: exercises.primaryMuscles,
        secondaryMuscles: exercises.secondaryMuscles,
      })
      .from(exercises)
      .where(inArray(exercises.id, used))
      .all()
      .map(({ id, ...trained }) => [id, trained]),
  );
  // Left joins, because a workout counts as one even without a working set.
  const rows = db
    .select({
      workoutId: workouts.id,
      startedAt: workouts.startedAt,
      exerciseId: workoutExercises.exerciseId,
      workingSets: count(workoutSets.id),
    })
    .from(workouts)
    .leftJoin(workoutExercises, eq(workoutExercises.workoutId, workouts.id))
    .leftJoin(workoutSets, and(eq(workoutSets.workoutExerciseId, workoutExercises.id), workingSets))
    .where(eq(workouts.status, 'finished'))
    .groupBy(workouts.id, workoutExercises.exerciseId)
    .orderBy(asc(workouts.startedAt), asc(workouts.id))
    .all();

  const list: MuscleWorkout[] = [];
  let lastId: string | null = null;
  let entries: MuscleWork[] = [];
  for (const row of rows) {
    if (row.workoutId !== lastId) {
      lastId = row.workoutId;
      entries = [];
      list.push({ day: dayOf(row.startedAt), exercises: entries });
    }
    if (row.exerciseId !== null) {
      // A foreign key keeps every used exercise in place.
      entries.push({ muscles: muscles.get(row.exerciseId)!, workingSets: row.workingSets });
    }
  }
  return list;
}
