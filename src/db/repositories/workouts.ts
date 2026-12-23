import {
  and,
  asc,
  count,
  desc,
  eq,
  getTableColumns,
  inArray,
  isNotNull,
  lt,
  ne,
  sql,
} from 'drizzle-orm';

import type { WorkoutTimes } from '@/lib/duration';
import type { FinishedWorkout, WorkoutContent } from '@/lib/workoutContent';
import { LIFT_TYPES, type WorkoutTotals } from '@/lib/workoutStats';

import type { Db } from '../database';
import { exercises, workoutExercises, workouts, workoutSets } from '../schema';
import { inTransaction, withNormalizedName, type DataContext } from './context';
import { planToWorkoutContent, workoutToPlanContent } from './contentMapping';
import type { Exercise } from './exercises';
import { createPlan, getPlanDetail, type Plan } from './plans';

export type Workout = typeof workouts.$inferSelect;
export type WorkoutExercise = typeof workoutExercises.$inferSelect;
export type WorkoutSet = typeof workoutSets.$inferSelect;

/** A finished workout with what it came to. */
export type WorkoutSummary = Workout & WorkoutTimes & WorkoutTotals;

export type WorkoutDetail = Workout & {
  exercises: (WorkoutExercise & { exercise: Exercise; sets: WorkoutSet[] })[];
};

export type FinishedWorkoutDetail = WorkoutDetail & WorkoutTimes;

/** One occurrence of an exercise in a finished workout, sets in order. */
export type ExerciseOccurrence = {
  workoutId: string;
  workoutName: string;
  startedAt: number;
  workoutExerciseId: string;
  sets: WorkoutSet[];
};

/**
 * Saves a change to a workout's exercises and sets: writes the rows that differ between the two
 * versions and deletes the ones that are gone, all or nothing. Entries are compared by identity,
 * so edits must copy what they change (see `WorkoutContent`). `before` is what is stored now.
 *
 * A finished workout also gets a new `updatedAt`: live reads of previous results watch only
 * `workouts`. The one in progress does not, as every key typed in it is saved.
 */
export function saveWorkoutContent(
  ctx: DataContext,
  workoutId: string,
  before: WorkoutContent,
  after: WorkoutContent,
): void {
  inTransaction(ctx, ({ db, now }) => {
    const setIds = (content: WorkoutContent) =>
      content.flatMap((exercise) => exercise.sets.map((set) => set.id));
    const goneExercises = without(
      before.map((exercise) => exercise.id),
      after.map((exercise) => exercise.id),
    );
    db.delete(workoutExercises).where(inArray(workoutExercises.id, goneExercises)).run();
    db.delete(workoutSets)
      .where(inArray(workoutSets.id, without(setIds(before), setIds(after))))
      .run();

    const stored = new Map(
      before.map((exercise, position) => [exercise.id, { exercise, position }]),
    );
    after.forEach((exercise, position) => {
      const old = stored.get(exercise.id);
      if (old?.exercise === exercise && old.position === position) {
        return;
      }
      const { sets, ...fields } = exercise;
      const exerciseRow = { ...fields, workoutId, position };
      db.insert(workoutExercises)
        .values(exerciseRow)
        .onConflictDoUpdate({ target: workoutExercises.id, set: exerciseRow })
        .run();
      sets.forEach((set, setPosition) => {
        if (old?.exercise.sets[setPosition] === set) {
          return;
        }
        const setRow = { ...set, workoutExerciseId: exercise.id, position: setPosition };
        db.insert(workoutSets)
          .values(setRow)
          .onConflictDoUpdate({ target: workoutSets.id, set: setRow })
          .run();
      });
    });
    db.update(workouts)
      .set({ updatedAt: now() })
      .where(and(eq(workouts.id, workoutId), eq(workouts.status, 'finished')))
      .run();
  });
}

const without = (ids: readonly string[], kept: readonly string[]): string[] => {
  const keep = new Set(kept);
  return ids.filter((id) => !keep.has(id));
};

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

/** A finished workout with its content; null for an unknown one and the one in progress. */
export function getFinishedWorkout(db: Db, id: string): FinishedWorkoutDetail | null {
  const workout = getWorkoutDetail(db, id);
  if (workout === null || workout.status !== 'finished') {
    return null;
  }
  return { ...workout, endedAt: workout.endedAt ?? workout.startedAt };
}

/** The SQL side of `isWorkingSet`. */
export const workingSets = and(
  isNotNull(workoutSets.completedAt),
  ne(workoutSets.setType, 'warmup'),
);

/**
 * Every finished workout with its totals, newest first, for the history list and calendar.
 *
 * SQLite adds up the sets, because loading every set ever logged would be slow. The sums follow
 * `workoutTotals`, and a test holds the two together.
 */
export function listFinishedWorkouts(db: Db): WorkoutSummary[] {
  const load = sql`max(0, coalesce(${workoutSets.weightKg}, 0)) * coalesce(${workoutSets.reps}, 0)`;
  const totals = db
    .select({
      workoutId: workoutExercises.workoutId,
      volumeKg: sql<number>`sum(iif(${inArray(exercises.type, LIFT_TYPES)}, ${load}, 0))`.as(
        'volume_kg',
      ),
      workingSets: count().as('working_sets'),
    })
    .from(workoutExercises)
    .innerJoin(exercises, eq(exercises.id, workoutExercises.exerciseId))
    .innerJoin(workoutSets, eq(workoutSets.workoutExerciseId, workoutExercises.id))
    .where(workingSets)
    .groupBy(workoutExercises.workoutId)
    .as('totals');
  return db
    .select({
      ...getTableColumns(workouts),
      endedAt: sql<number>`coalesce(${workouts.endedAt}, ${workouts.startedAt})`,
      volumeKg: sql<number>`coalesce(${totals.volumeKg}, 0)`,
      workingSets: sql<number>`coalesce(${totals.workingSets}, 0)`,
    })
    .from(workouts)
    .leftJoin(totals, eq(totals.workoutId, workouts.id))
    .where(eq(workouts.status, 'finished'))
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
    if (plan !== null) {
      saveWorkoutContent(tx, workout.id, [], planToWorkoutContent(plan, tx.newId));
    }
    return workout;
  });
}

/** Edits workout fields. */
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

/**
 * Saves the editor of a finished workout: its fields and content, all or nothing. `before` is
 * the content stored now, which the edited one was made from (see `saveWorkoutContent`).
 */
export function saveWorkoutEdits(
  ctx: DataContext,
  id: string,
  before: WorkoutContent,
  { exercises: after, ...fields }: FinishedWorkout,
): void {
  inTransaction(ctx, (tx) => {
    updateWorkout(tx, id, fields);
    saveWorkoutContent(tx, id, before, after);
  });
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

/** Adds a workout that was done elsewhere to the history, all or nothing. */
export function addFinishedWorkout(
  ctx: DataContext,
  { exercises: content, ...fields }: FinishedWorkout,
): void {
  inTransaction(ctx, (tx) => {
    const id = tx.newId();
    const now = tx.now();
    tx.db
      .insert(workouts)
      .values({ ...fields, id, status: 'finished', createdAt: now, updatedAt: now })
      .run();
    saveWorkoutContent(tx, id, [], content);
  });
}

/** When every workout started, UTC ms. */
export function listWorkoutStarts(db: Db): Set<number> {
  const rows = db.select({ startedAt: workouts.startedAt }).from(workouts).all();
  return new Set(rows.map(({ startedAt }) => startedAt));
}

/** Deletes a workout with all its exercises and sets (discarding or deleting from history). */
export function deleteWorkout(ctx: DataContext, id: string): void {
  ctx.db.delete(workouts).where(eq(workouts.id, id)).run();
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
    return createPlan(tx, { ...input, exercises: workoutToPlanContent(workout.exercises) });
  });
}
