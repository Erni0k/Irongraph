import { and, asc, desc, eq, gte, inArray, lt } from 'drizzle-orm';

import type { Db } from '../database';
import { workoutExercises, workouts, workoutSets } from '../schema';
import {
  applyOrder,
  inTransaction,
  nextPosition,
  withNormalizedName,
  type DataContext,
} from './context';
import { planToWorkoutDrafts, workoutToPlanContent } from './contentMapping';
import type { Exercise } from './exercises';
import { createPlan, getPlanDetail, type Plan } from './plans';

export type Workout = typeof workouts.$inferSelect;
export type WorkoutExercise = typeof workoutExercises.$inferSelect;
export type WorkoutSet = typeof workoutSets.$inferSelect;

export type WorkoutDetail = Workout & {
  exercises: (WorkoutExercise & { exercise: Exercise; sets: WorkoutSet[] })[];
};

/** Values of a set; omitted ones stay empty. */
export type SetValues = Partial<
  Pick<
    WorkoutSet,
    'setType' | 'weightKg' | 'reps' | 'durationS' | 'distanceM' | 'rpe' | 'completedAt'
  >
>;

/** One occurrence of an exercise in a finished workout, sets in order. */
export type ExerciseOccurrence = {
  workoutId: string;
  workoutName: string;
  startedAt: number;
  workoutExerciseId: string;
  sets: WorkoutSet[];
};

/** One exercise of a workout with its sets, in order. */
export type WorkoutExerciseDraft = Omit<
  typeof workoutExercises.$inferInsert,
  'id' | 'workoutId' | 'position'
> & { sets: SetValues[] };

/** Mirrors `insertContent` of plans: exercises and their sets, positions from the order. */
function insertWorkoutContent(
  ctx: DataContext,
  workoutId: string,
  content: readonly WorkoutExerciseDraft[],
) {
  content.forEach(({ sets, ...exercise }, exerciseIndex) => {
    const workoutExerciseId = ctx.newId();
    ctx.db
      .insert(workoutExercises)
      .values({ ...exercise, id: workoutExerciseId, workoutId, position: exerciseIndex })
      .run();
    if (sets.length > 0) {
      ctx.db
        .insert(workoutSets)
        .values(
          sets.map((set, setIndex) => ({
            ...set,
            id: ctx.newId(),
            workoutExerciseId,
            position: setIndex,
          })),
        )
        .run();
    }
  });
}

export function getActiveWorkout(db: Db): Workout | null {
  return db.select().from(workouts).where(eq(workouts.status, 'active')).get() ?? null;
}

export function getWorkoutDetail(db: Db, id: string): WorkoutDetail | null {
  const workout = db.query.workouts
    .findFirst({
      where: eq(workouts.id, id),
      with: {
        exercises: {
          orderBy: asc(workoutExercises.position),
          with: { exercise: true, sets: { orderBy: asc(workoutSets.position) } },
        },
      },
    })
    .sync();
  return workout ?? null;
}

/**
 * Finished workouts, newest first, optionally limited to `startedAt` in [from, to).
 * Feeds the history list and calendar.
 */
export function listFinishedWorkouts(
  db: Db,
  range: { from?: number; to?: number } = {},
): Workout[] {
  return db
    .select()
    .from(workouts)
    .where(
      and(
        eq(workouts.status, 'finished'),
        range.from === undefined ? undefined : gte(workouts.startedAt, range.from),
        range.to === undefined ? undefined : lt(workouts.startedAt, range.to),
      ),
    )
    .orderBy(desc(workouts.startedAt))
    .all();
}

function requirePlan(db: Db, planId: string) {
  const plan = getPlanDetail(db, planId);
  if (plan === null) {
    throw new Error(`Cannot start a workout from unknown plan ${planId}`);
  }
  return plan;
}

/**
 * Starts a workout, empty or from a plan. A plan's exercises, rest times and sets are copied,
 * with the targets as the set values to tick off. Throws for an unknown plan and while
 * another workout is active.
 */
export function startWorkout(
  ctx: DataContext,
  input: { name: string; planId?: string | null },
): Workout {
  return inTransaction(ctx, (tx) => {
    const plan = input.planId == null ? null : requirePlan(tx.db, input.planId);
    const now = tx.now();
    const workout = tx.db
      .insert(workouts)
      .values({
        id: tx.newId(),
        planId: plan?.id ?? null,
        name: input.name.trim(),
        status: 'active',
        startedAt: now,
        endedAt: null,
        note: null,
        createdAt: now,
        updatedAt: now,
      })
      .returning()
      .get();
    insertWorkoutContent(tx, workout.id, plan === null ? [] : planToWorkoutDrafts(plan));
    return workout;
  });
}

/** Edits workout fields; also used to correct dates and notes of finished workouts. */
export function updateWorkout(
  ctx: DataContext,
  id: string,
  patch: Partial<Pick<Workout, 'name' | 'note' | 'startedAt' | 'endedAt'>>,
): void {
  ctx.db
    .update(workouts)
    .set({ ...withNormalizedName(patch), updatedAt: ctx.now() })
    .where(eq(workouts.id, id))
    .run();
}

/** Marks the active workout as finished now. Returns false if it was not active. */
export function finishWorkout(ctx: DataContext, id: string): boolean {
  const now = ctx.now();
  const result = ctx.db
    .update(workouts)
    .set({ status: 'finished', endedAt: now, updatedAt: now })
    .where(and(eq(workouts.id, id), eq(workouts.status, 'active')))
    .returning({ id: workouts.id })
    .all();
  return result.length > 0;
}

/** Deletes a workout with all its exercises and sets (discarding or deleting from history). */
export function deleteWorkout(ctx: DataContext, id: string): void {
  ctx.db.delete(workouts).where(eq(workouts.id, id)).run();
}

export function addWorkoutExercise(
  ctx: DataContext,
  workoutId: string,
  exerciseId: string,
  options: Partial<Pick<WorkoutExercise, 'supersetGroup' | 'restSeconds' | 'note'>> = {},
): WorkoutExercise {
  return ctx.db
    .insert(workoutExercises)
    .values({
      id: ctx.newId(),
      workoutId,
      exerciseId,
      position: nextPosition(
        ctx.db,
        workoutExercises,
        workoutExercises.position,
        eq(workoutExercises.workoutId, workoutId),
      ),
      ...options,
    })
    .returning()
    .get();
}

/** Edits an exercise of a workout; a new `exerciseId` swaps the exercise and keeps the sets. */
export function updateWorkoutExercise(
  ctx: DataContext,
  id: string,
  patch: Partial<Pick<WorkoutExercise, 'exerciseId' | 'supersetGroup' | 'restSeconds' | 'note'>>,
): void {
  ctx.db.update(workoutExercises).set(patch).where(eq(workoutExercises.id, id)).run();
}

export function removeWorkoutExercise(ctx: DataContext, id: string): void {
  ctx.db.delete(workoutExercises).where(eq(workoutExercises.id, id)).run();
}

export function reorderWorkoutExercises(
  ctx: DataContext,
  workoutId: string,
  ids: readonly string[],
): void {
  applyOrder(ctx, ids, (db, id, position) => {
    db.update(workoutExercises)
      .set({ position })
      .where(and(eq(workoutExercises.id, id), eq(workoutExercises.workoutId, workoutId)))
      .run();
  });
}

/** Appends a set to an exercise of a workout. */
export function addWorkoutSet(
  ctx: DataContext,
  workoutExerciseId: string,
  values: SetValues = {},
): WorkoutSet {
  return ctx.db
    .insert(workoutSets)
    .values({
      id: ctx.newId(),
      workoutExerciseId,
      position: nextPosition(
        ctx.db,
        workoutSets,
        workoutSets.position,
        eq(workoutSets.workoutExerciseId, workoutExerciseId),
      ),
      ...values,
    })
    .returning()
    .get();
}

/** Edits a set; ticking it off is `{ completedAt: now }`, unticking `{ completedAt: null }`. */
export function updateWorkoutSet(ctx: DataContext, id: string, patch: SetValues): void {
  ctx.db.update(workoutSets).set(patch).where(eq(workoutSets.id, id)).run();
}

export function removeWorkoutSet(ctx: DataContext, id: string): void {
  ctx.db.delete(workoutSets).where(eq(workoutSets.id, id)).run();
}

/**
 * Every occurrence of an exercise in finished workouts, newest first. Source data for exercise
 * history, records and charts (SPEC §9). `before` limits it to workouts started earlier.
 */
export function listExerciseHistory(
  db: Db,
  exerciseId: string,
  options: { before?: number; limit?: number } = {},
): ExerciseOccurrence[] {
  let query = db
    .select({
      workoutId: workouts.id,
      workoutName: workouts.name,
      startedAt: workouts.startedAt,
      workoutExerciseId: workoutExercises.id,
    })
    .from(workoutExercises)
    .innerJoin(workouts, eq(workouts.id, workoutExercises.workoutId))
    .where(
      and(
        eq(workoutExercises.exerciseId, exerciseId),
        eq(workouts.status, 'finished'),
        options.before === undefined ? undefined : lt(workouts.startedAt, options.before),
      ),
    )
    .orderBy(desc(workouts.startedAt), asc(workoutExercises.position))
    .$dynamic();
  if (options.limit !== undefined) {
    query = query.limit(options.limit);
  }
  const occurrences = query.all();
  if (occurrences.length === 0) {
    return [];
  }

  const sets = db
    .select()
    .from(workoutSets)
    .where(
      inArray(
        workoutSets.workoutExerciseId,
        occurrences.map((occurrence) => occurrence.workoutExerciseId),
      ),
    )
    .orderBy(asc(workoutSets.position))
    .all();
  const setsByOccurrence = new Map<string, WorkoutSet[]>();
  for (const set of sets) {
    const group = setsByOccurrence.get(set.workoutExerciseId);
    if (group) {
      group.push(set);
    } else {
      setsByOccurrence.set(set.workoutExerciseId, [set]);
    }
  }
  return occurrences.map((occurrence) => ({
    ...occurrence,
    sets: setsByOccurrence.get(occurrence.workoutExerciseId) ?? [],
  }));
}

/** The latest finished occurrence of an exercise: the grey "previous" values (SPEC §6). */
export function getPreviousPerformance(
  db: Db,
  exerciseId: string,
  before?: number,
): ExerciseOccurrence | null {
  return listExerciseHistory(db, exerciseId, { before, limit: 1 })[0] ?? null;
}

/**
 * "Save as plan" (SPEC §5): a new plan with the exercises and sets of any workout, 1:1.
 * Logged values become the targets. Returns null when the workout does not exist.
 */
export function saveWorkoutAsPlan(
  ctx: DataContext,
  workoutId: string,
  input: { name: string; folderId?: string | null },
): Plan | null {
  return inTransaction(ctx, (tx) => {
    const workout = getWorkoutDetail(tx.db, workoutId);
    if (workout === null) {
      return null;
    }
    return createPlan(tx, { ...input, exercises: workoutToPlanContent(workout) });
  });
}
