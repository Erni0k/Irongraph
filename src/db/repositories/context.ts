import { sql, type SQL } from 'drizzle-orm';
import type { SQLiteColumn, SQLiteTable } from 'drizzle-orm/sqlite-core';

import type { Db } from '../database';

/**
 * What every writing repository function needs. IDs and the clock are injected so tests
 * stay deterministic and run in Node without native modules.
 */
export type DataContext = {
  db: Db;
  newId: () => string;
  /** Current time, UTC milliseconds. */
  now: () => number;
};

/** Runs `work` in one transaction; repository calls made with the passed context join it. */
export function inTransaction<T>(ctx: DataContext, work: (tx: DataContext) => T): T {
  return ctx.db.transaction((tx) => work({ ...ctx, db: tx }));
}

const trim = (name: string) => name.trim();

/** The patch with its `name`, if it has one, normalized: trimmed unless a stricter rule is given. */
export function withNormalizedName<P extends { name?: string }>(
  patch: P,
  normalize: (name: string) => string = trim,
): P {
  return patch.name === undefined ? patch : { ...patch, name: normalize(patch.name) };
}

/** The position after the last row matching `where`, or 0 for none. */
export function nextPosition(
  db: Db,
  table: SQLiteTable,
  positionColumn: SQLiteColumn,
  where?: SQL,
): number {
  const row = db
    .select({ next: sql<number>`coalesce(max(${positionColumn}), -1) + 1` })
    .from(table)
    .where(where)
    .get();
  return row?.next ?? 0;
}

/**
 * Stores the order of `ids` as positions 0..n-1 in one transaction. `setPosition` updates a
 * single row and must scope the update to the parent, so foreign ids are ignored.
 */
export function applyOrder(
  ctx: DataContext,
  ids: readonly string[],
  setPosition: (db: Db, id: string, position: number) => void,
): void {
  inTransaction(ctx, (tx) => {
    ids.forEach((id, position) => setPosition(tx.db, id, position));
  });
}
