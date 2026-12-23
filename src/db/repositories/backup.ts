import { getTableColumns, sql } from 'drizzle-orm';
import type { SQLiteTable } from 'drizzle-orm/sqlite-core';

import { parseBackupStatus, type BackupStatus } from '@/lib/backupFiles';
import type { BackupData, BackupTableName } from '@/lib/backupTables';

import type { Db } from '../database';
import {
  bodyWeightEntries,
  dashboardTiles,
  exercises,
  folders,
  importExerciseMappings,
  planExercises,
  plans,
  planSets,
  settings,
  workoutExercises,
  workouts,
  workoutSets,
} from '../schema';
import { getMeta, META_KEYS, setMeta } from './appMeta';

/** A table whose rows are those of the backup's table `T`. */
type TableOf<T extends BackupTableName> = SQLiteTable & { $inferSelect: BackupData[T][number] };

/** Every table after the ones it refers to: rows go in in this order, and out in reverse. */
const TABLES = {
  exercises,
  folders,
  plans,
  planExercises,
  planSets,
  workouts,
  workoutExercises,
  workoutSets,
  bodyWeightEntries,
  dashboardTiles,
  settings,
  importExerciseMappings,
} as const satisfies { [T in BackupTableName]: TableOf<T> };

const TABLE_ENTRIES = Object.entries(TABLES) as [BackupTableName, SQLiteTable][];

/**
 * Everything the user has. `app_meta` stays out: it describes this phone (the backup folder, the
 * running rest, what was seeded and asked), not the user's data.
 */
export const readBackupData = (db: Db): BackupData =>
  // The type of `TABLES` guarantees the rows; `Object.fromEntries` only loses track of the names.
  Object.fromEntries(
    TABLE_ENTRIES.map(([name, table]) => [name, db.select().from(table).all()]),
  ) as BackupData;

/**
 * Inserts rows one by one with a single prepared statement. Building longer INSERTs takes Drizzle
 * several times as long, which counts with years of sets. An empty tile config is stored as the
 * JSON `null` this way, which reads the same as no value.
 */
function insertRows(db: Db, table: SQLiteTable, rows: readonly Record<string, unknown>[]): void {
  const columns = Object.keys(getTableColumns(table));
  const insert = db
    .insert(table)
    .values(Object.fromEntries(columns.map((name) => [name, sql.placeholder(name)])))
    .prepare();
  rows.forEach((row) => insert.run(row));
}

/** Replaces everything `readBackupData` reads. Run it in a transaction. */
export function replaceBackupData(db: Db, data: BackupData): void {
  for (const [, table] of [...TABLE_ENTRIES].reverse()) {
    // Without a condition SQLite empties the table without telling the live reads.
    db.delete(table)
      .where(sql`true`)
      .run();
  }
  for (const [name, table] of TABLE_ENTRIES) {
    insertRows(db, table, data[name]);
  }
}

export const getBackupStatus = (db: Db): BackupStatus =>
  parseBackupStatus(getMeta(db, META_KEYS.backup));

export function updateBackupStatus(db: Db, patch: Partial<BackupStatus>): void {
  setMeta(db, META_KEYS.backup, JSON.stringify({ ...getBackupStatus(db), ...patch }));
}
