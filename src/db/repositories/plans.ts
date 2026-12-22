import {
  and,
  asc,
  count,
  eq,
  getTableColumns,
  isNull,
  max,
  sql,
  type SQLWrapper,
} from 'drizzle-orm';

import type { PlannedExercise } from '@/lib/planContent';

import type { Db } from '../database';
import { planExercises, plans, planSets, workouts } from '../schema';
import { planContent } from './contentMapping';
import {
  applyOrder,
  inTransaction,
  nextPosition,
  withNormalizedName,
  type DataContext,
} from './context';
import type { Exercise } from './exercises';

export type Plan = typeof plans.$inferSelect;
export type PlanExercise = typeof planExercises.$inferSelect;
export type PlanSet = typeof planSets.$inferSelect;

type LastPerformed = {
  /** Start of the latest finished workout from this plan, UTC ms; null if never done. */
  lastPerformedAt: number | null;
};

export type PlanSummary = Plan & LastPerformed & { exerciseCount: number };

export type PlanDetail = Plan &
  LastPerformed & {
    exercises: (PlanExercise & { exercise: Exercise; sets: PlanSet[] })[];
  };

export type NewPlan = {
  name: string;
  folderId?: string | null;
  note?: string | null;
  exercises?: PlannedExercise[];
};

/** Finished workouts started from the plan: the ones that count as doing it. */
const doneFromPlan = (planId: SQLWrapper | string) =>
  and(eq(workouts.planId, planId), eq(workouts.status, 'finished'));

// Correlated with `plans.id`, so the join in `listPlans` cannot multiply the exercise count.
const lastPerformedAt = sql<number | null>`(
  select max(${workouts.startedAt}) from ${workouts} where ${doneFromPlan(plans.id)}
)`;

/** Every plan in display order: loose plans and each folder's plans sort by `position`. */
export function listPlans(db: Db): PlanSummary[] {
  return db
    .select({
      ...getTableColumns(plans),
      exerciseCount: count(planExercises.id),
      lastPerformedAt,
    })
    .from(plans)
    .leftJoin(planExercises, eq(planExercises.planId, plans.id))
    .groupBy(plans.id)
    .orderBy(asc(plans.position))
    .all();
}

export function getPlanDetail(db: Db, id: string): PlanDetail | null {
  const plan = db.query.plans
    .findFirst({
      where: eq(plans.id, id),
      with: {
        exercises: {
          orderBy: asc(planExercises.position),
          with: { exercise: true, sets: { orderBy: asc(planSets.position) } },
        },
      },
    })
    .sync();
  if (plan === undefined) {
    return null;
  }
  const last = db
    .select({ at: max(workouts.startedAt) })
    .from(workouts)
    .where(doneFromPlan(id))
    .get();
  return { ...plan, lastPerformedAt: last?.at ?? null };
}

const folderScope = (folderId: string | null) =>
  folderId === null ? isNull(plans.folderId) : eq(plans.folderId, folderId);

function insertContent(ctx: DataContext, planId: string, content: readonly PlannedExercise[]) {
  content.forEach(({ sets, ...exercise }, exerciseIndex) => {
    const planExerciseId = ctx.newId();
    ctx.db
      .insert(planExercises)
      .values({ ...exercise, id: planExerciseId, planId, position: exerciseIndex })
      .run();
    if (sets.length > 0) {
      ctx.db
        .insert(planSets)
        .values(
          sets.map((set, setIndex) => ({
            ...set,
            id: ctx.newId(),
            planExerciseId,
            position: setIndex,
          })),
        )
        .run();
    }
  });
}

/** Creates a plan at the end of its folder (or of the loose plans), with optional content. */
export function createPlan(ctx: DataContext, input: NewPlan): Plan {
  return inTransaction(ctx, (tx) => {
    const folderId = input.folderId ?? null;
    const now = tx.now();
    const plan = tx.db
      .insert(plans)
      .values({
        id: tx.newId(),
        folderId,
        name: input.name.trim(),
        note: input.note ?? null,
        position: nextPosition(tx.db, plans, plans.position, folderScope(folderId)),
        createdAt: now,
        updatedAt: now,
      })
      .returning()
      .get();
    insertContent(tx, plan.id, input.exercises ?? []);
    return plan;
  });
}

export function updatePlan(
  ctx: DataContext,
  id: string,
  patch: Partial<Pick<Plan, 'name' | 'note'>>,
): void {
  ctx.db
    .update(plans)
    .set({ ...withNormalizedName(patch), updatedAt: ctx.now() })
    .where(eq(plans.id, id))
    .run();
}

/** Replaces all exercises and sets of a plan, e.g. from the editor or "Update plan?". */
export function replacePlanContent(
  ctx: DataContext,
  planId: string,
  content: readonly PlannedExercise[],
): void {
  inTransaction(ctx, (tx) => {
    tx.db.delete(planExercises).where(eq(planExercises.planId, planId)).run();
    insertContent(tx, planId, content);
    tx.db.update(plans).set({ updatedAt: tx.now() }).where(eq(plans.id, planId)).run();
  });
}

/** Saves the editor: name, note and content of an existing plan, all or nothing. */
export function savePlanEdits(
  ctx: DataContext,
  id: string,
  edits: Pick<Plan, 'name' | 'note'> & { exercises: readonly PlannedExercise[] },
): void {
  inTransaction(ctx, (tx) => {
    updatePlan(tx, id, { name: edits.name, note: edits.note });
    replacePlanContent(tx, id, edits.exercises);
  });
}

/** Copies a plan with all its content into the same folder. */
export function duplicatePlan(ctx: DataContext, id: string, name: string): Plan | null {
  return inTransaction(ctx, (tx) => {
    const source = getPlanDetail(tx.db, id);
    if (source === null) {
      return null;
    }
    return createPlan(tx, {
      name,
      folderId: source.folderId,
      note: source.note,
      exercises: planContent(source),
    });
  });
}

/** Moves a plan into a folder, or out of any folder with `null`, at the end of the target. */
export function movePlan(ctx: DataContext, id: string, folderId: string | null): void {
  inTransaction(ctx, (tx) => {
    tx.db
      .update(plans)
      .set({
        folderId,
        position: nextPosition(tx.db, plans, plans.position, folderScope(folderId)),
        updatedAt: tx.now(),
      })
      .where(eq(plans.id, id))
      .run();
  });
}

/** Deletes a plan and its content. Workouts started from it keep their history. */
export function deletePlan(ctx: DataContext, id: string): void {
  ctx.db.delete(plans).where(eq(plans.id, id)).run();
}

/** Stores the order of the plans of one folder (or of the loose plans with `null`). */
export function reorderPlans(
  ctx: DataContext,
  folderId: string | null,
  ids: readonly string[],
): void {
  applyOrder(ctx, ids, (db, id, position) => {
    db.update(plans)
      .set({ position })
      .where(and(eq(plans.id, id), folderScope(folderId)))
      .run();
  });
}
