import { getTableName } from 'drizzle-orm';
import type { SQLiteTable } from 'drizzle-orm/sqlite-core';
import { addDatabaseChangeListener } from 'expo-sqlite';

/**
 * Calls `listener` whenever a row of one of `tables` changes, until the returned function is
 * called. Bursts of changes (a transaction writes many rows, each reported on its own) collapse
 * into one call per frame. There are no frames in the background: the call then waits until the
 * app is back.
 */
export function onTablesChange(tables: readonly SQLiteTable[], listener: () => void): () => void {
  const watched = new Set(tables.map((table) => getTableName(table)));
  let frame: number | null = null;
  const subscription = addDatabaseChangeListener(({ tableName }) => {
    if (!watched.has(tableName) || frame !== null) {
      return;
    }
    frame = requestAnimationFrame(() => {
      frame = null;
      listener();
    });
  });
  return () => {
    subscription.remove();
    if (frame !== null) {
      cancelAnimationFrame(frame);
    }
  };
}
