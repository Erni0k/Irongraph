import { asc, eq, sql } from 'drizzle-orm';

import type { Equipment, ExerciseType, Muscle } from '@/lib/exerciseCatalog';

import type { Db } from '../database';
import { exercises, planExercises, workoutExercises } from '../schema';
import { inTransaction, withTrimmedName, type DataContext } from './context';

export type Exercise = typeof exercises.$inferSelect;

export type CustomExerciseInput = {
  name: string;
  type: ExerciseType;
  primaryMuscles: Muscle[];
  secondaryMuscles: Muscle[];
  equipment: Equipment | null;
};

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
      name: input.name.trim(),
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
    .set({ ...withTrimmedName(patch), updatedAt: ctx.now() })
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

/**
 * Removes an exercise the way SPEC §4 asks: an unused custom exercise is deleted, anything
 * else (library exercises, or exercises in a workout or plan) is archived so history stays.
 */
export function deleteExercise(ctx: DataContext, id: string): 'deleted' | 'archived' | 'missing' {
  return inTransaction(ctx, (tx) => {
    const exercise = getExercise(tx.db, id);
    if (exercise === null) {
      return 'missing';
    }
    if (exercise.source === 'custom' && !isExerciseInUse(tx.db, id)) {
      tx.db.delete(exercises).where(eq(exercises.id, id)).run();
      return 'deleted';
    }
    setExerciseArchived(tx, id, true);
    return 'archived';
  });
}
