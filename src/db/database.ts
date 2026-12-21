import type { BaseSQLiteDatabase } from 'drizzle-orm/sqlite-core';

import type * as schema from './schema';

/**
 * A synchronous Drizzle database over the app schema: expo-sqlite in the app,
 * better-sqlite3 in tests. Transactions are also of this type, so repository
 * functions compose inside `db.transaction`.
 *
 * Because the driver is synchronous, transaction callbacks must be synchronous too:
 * use `.run()`, `.all()` and `.get()` inside them, never `await`.
 */
export type Db = BaseSQLiteDatabase<'sync', unknown, typeof schema>;

/** PRAGMAs every connection needs; SQLite resets them per connection. */
export const CONNECTION_PRAGMAS = 'PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL;';
