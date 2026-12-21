import { asc, count, eq, getTableColumns, isNull } from 'drizzle-orm';

import type { Db } from '../database';
import { folders, plans } from '../schema';
import { applyOrder, inTransaction, nextPosition, type DataContext } from './context';

export type Folder = typeof folders.$inferSelect;
export type FolderWithCount = Folder & { planCount: number };

/** Folders in display order with the number of plans in each ("Routine · 4 items"). */
export function listFolders(db: Db): FolderWithCount[] {
  return db
    .select({ ...getTableColumns(folders), planCount: count(plans.id) })
    .from(folders)
    .leftJoin(plans, eq(plans.folderId, folders.id))
    .groupBy(folders.id)
    .orderBy(asc(folders.position))
    .all();
}

export function getFolder(db: Db, id: string): Folder | null {
  return db.select().from(folders).where(eq(folders.id, id)).get() ?? null;
}

export function createFolder(ctx: DataContext, name: string): Folder {
  const now = ctx.now();
  return ctx.db
    .insert(folders)
    .values({
      id: ctx.newId(),
      name: name.trim(),
      position: nextPosition(ctx.db, folders, folders.position),
      createdAt: now,
      updatedAt: now,
    })
    .returning()
    .get();
}

export function renameFolder(ctx: DataContext, id: string, name: string): void {
  ctx.db
    .update(folders)
    .set({ name: name.trim(), updatedAt: ctx.now() })
    .where(eq(folders.id, id))
    .run();
}

/** Deletes the folder; its plans move to the end of the loose plans, keeping their order. */
export function deleteFolder(ctx: DataContext, id: string): void {
  inTransaction(ctx, (tx) => {
    const start = nextPosition(tx.db, plans, plans.position, isNull(plans.folderId));
    const contained = tx.db
      .select({ id: plans.id })
      .from(plans)
      .where(eq(plans.folderId, id))
      .orderBy(asc(plans.position))
      .all();
    const now = tx.now();
    contained.forEach((plan, index) => {
      tx.db
        .update(plans)
        .set({ folderId: null, position: start + index, updatedAt: now })
        .where(eq(plans.id, plan.id))
        .run();
    });
    tx.db.delete(folders).where(eq(folders.id, id)).run();
  });
}

export function reorderFolders(ctx: DataContext, ids: readonly string[]): void {
  applyOrder(ctx, ids, (db, id, position) => {
    db.update(folders).set({ position }).where(eq(folders.id, id)).run();
  });
}
