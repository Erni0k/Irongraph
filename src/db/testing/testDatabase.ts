import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';
import path from 'node:path';

import { CONNECTION_PRAGMAS, type Db } from '../database';
import type { DataContext } from '../repositories/context';
import * as schema from '../schema';

export const TEST_START_TIME = Date.UTC(2026, 0, 5, 18, 0, 0);

export type TestContext = DataContext & {
  /** Moves the fake clock forward. */
  advance: (ms: number) => void;
  close: () => void;
};

/**
 * In-memory SQLite in Node with the real migrations applied: the same schema, SQL and
 * synchronous driver semantics as expo-sqlite on the phone. IDs and time are deterministic.
 */
export function createTestContext(): TestContext {
  const sqlite = new Database(':memory:');
  sqlite.exec(CONNECTION_PRAGMAS);
  const db: Db = drizzle(sqlite, { schema });
  migrate(drizzle(sqlite), { migrationsFolder: path.join(__dirname, '..', 'migrations') });

  let time = TEST_START_TIME;
  let counter = 0;
  return {
    db,
    newId: () => `id-${String((counter += 1)).padStart(6, '0')}`,
    now: () => time,
    advance: (ms) => {
      time += ms;
    },
    close: () => sqlite.close(),
  };
}
