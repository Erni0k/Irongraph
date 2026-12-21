import { desc, eq } from 'drizzle-orm';

import type { Db } from '../database';
import { bodyWeightEntries } from '../schema';
import type { DataContext } from './context';

export type BodyWeightEntry = typeof bodyWeightEntries.$inferSelect;

/** All entries, newest measurement first. */
export function listBodyWeight(db: Db): BodyWeightEntry[] {
  return db
    .select()
    .from(bodyWeightEntries)
    .orderBy(desc(bodyWeightEntries.measuredAt), desc(bodyWeightEntries.id))
    .all();
}

export function getLatestBodyWeight(db: Db): BodyWeightEntry | null {
  return (
    db
      .select()
      .from(bodyWeightEntries)
      .orderBy(desc(bodyWeightEntries.measuredAt), desc(bodyWeightEntries.id))
      .limit(1)
      .get() ?? null
  );
}

/** Adds an entry; `measuredAt` defaults to now. */
export function addBodyWeight(
  ctx: DataContext,
  weightKg: number,
  measuredAt: number = ctx.now(),
): BodyWeightEntry {
  const now = ctx.now();
  return ctx.db
    .insert(bodyWeightEntries)
    .values({ id: ctx.newId(), weightKg, measuredAt, createdAt: now, updatedAt: now })
    .returning()
    .get();
}

export function updateBodyWeight(
  ctx: DataContext,
  id: string,
  patch: Partial<Pick<BodyWeightEntry, 'weightKg' | 'measuredAt'>>,
): void {
  ctx.db
    .update(bodyWeightEntries)
    .set({ ...patch, updatedAt: ctx.now() })
    .where(eq(bodyWeightEntries.id, id))
    .run();
}

export function deleteBodyWeight(ctx: DataContext, id: string): void {
  ctx.db.delete(bodyWeightEntries).where(eq(bodyWeightEntries.id, id)).run();
}
