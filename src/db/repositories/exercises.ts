import { asc, desc, eq, sql } from 'drizzle-orm';

import { normalizeExerciseName, type ValidExerciseDraft } from '@/lib/exerciseDraft';
import { exerciseRemoval } from '@/lib/exerciseRemoval';

import type { Db } from '../database';
import { exercises, planExercises, workoutExercises, workouts } from '../schema';
import { inTransaction, withNormalizedName, type DataContext } from './context';

export type Exercise = typeof exercises.$inferSelect;

/** Fields of a new custom exercise; `validateExerciseDraft` produces them from the form. */
export type CustomExerciseInput = ValidExerciseDraft;

/** What the user may change on any exercise, library ones included. */
export type ExercisePatch = Partial<CustomExerciseInput & Pick<Exercise, 'note' | 'restSeconds'>>;

/** Exercises by name, case-insensitive. Archived ones only when asked for. */
export function listExercises(db: Db, options: { includeArchived?: boolean } = {}): Exercise[] {
  return db
    .select()
    .from(exercises)
    .where(options.includeArchived ? undefined : eq(exercises.archived, false))
    .orderBy(sql`${exercises.name} collate nocase`, asc(exercises.id))
    .all();
}

/** Unarchived exercises from the most recent workouts first, each once, at most `limit`. */
export function listRecentExercises(db: Db, limit: number): Exercise[] {
  const lastUsedAt = sql<number>`max(${workouts.startedAt})`;
  return db
    .select({ exercise: exercises, lastUsedAt })
    .from(workoutExercises)
    .innerJoin(workouts, eq(workouts.id, workoutExercises.workoutId))
    .innerJoin(exercises, eq(exercises.id, workoutExercises.exerciseId))
    .where(eq(exercises.archived, false))
    .groupBy(exercises.id)
    .orderBy(desc(lastUsedAt), asc(exercises.id))
    .limit(limit)
    .all()
    .map((row) => row.exercise);
}

export function getExercise(db: Db, id: string): Exercise | null {
  return db.select().from(exercises).where(eq(exercises.id, id)).get() ?? null;
}

export function createCustomExercise(ctx: DataContext, input: CustomExerciseInput): Exercise {
  const now = ctx.now();
  return ctx.db
    .insert(exercises)
    .values({
      id: ctx.newId(),
      source: 'custom',
      libraryId: null,
      ...input,
      name: normalizeExerciseName(input.name),
      category: null,
      instructions: [],
      createdAt: now,
      updatedAt: now,
    })
    .returning()
    .get();
}

export function updateExercise(ctx: DataContext, id: string, patch: ExercisePatch): void {
  ctx.db
    .update(exercises)
    .set({ ...withNormalizedName(patch, normalizeExerciseName), updatedAt: ctx.now() })
    .where(eq(exercises.id, id))
    .run();
}

export function setExerciseArchived(ctx: DataContext, id: string, archived: boolean): void {
  ctx.db
    .update(exercises)
    .set({ archived, updatedAt: ctx.now() })
    .where(eq(exercises.id, id))
    .run();
}

/** Whether any workout or plan refers to the exercise. */
export function isExerciseInUse(db: Db, id: string): boolean {
  const inWorkouts = db
    .select({ id: workoutExercises.id })
    .from(workoutExercises)
    .where(eq(workoutExercises.exerciseId, id))
    .limit(1)
    .get();
  if (inWorkouts !== undefined) {
    return true;
  }
  const inPlans = db
    .select({ id: planExercises.id })
    .from(planExercises)
    .where(eq(planExercises.exerciseId, id))
    .limit(1)
    .get();
  return inPlans !== undefined;
}

/** Removes an exercise as `exerciseRemoval` decides, in one transaction. */
export function deleteExercise(ctx: DataContext, id: string): 'deleted' | 'archived' | 'missing' {
  return inTransaction(ctx, (tx) => {
    const exercise = getExercise(tx.db, id);
    if (exercise === null) {
      return 'missing';
    }
    if (exerciseRemoval(exercise, isExerciseInUse(tx.db, id)) === 'delete') {
      tx.db.delete(exercises).where(eq(exercises.id, id)).run();
      return 'deleted';
    }
    setExerciseArchived(tx, id, true);
    return 'archived';
  });
}
