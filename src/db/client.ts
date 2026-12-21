import { drizzle } from 'drizzle-orm/expo-sqlite';
import { getRandomValues } from 'expo-crypto';
import { openDatabaseSync } from 'expo-sqlite';

import { createIdGenerator } from '@/lib/id';

import { CONNECTION_PRAGMAS, type Db } from './database';
import type { DataContext } from './repositories/context';
import * as schema from './schema';

const DATABASE_NAME = 'irongraph.db';

/** The app's single connection. The change listener powers live queries. */
const sqlite = openDatabaseSync(DATABASE_NAME, { enableChangeListener: true });
sqlite.execSync(CONNECTION_PRAGMAS);

/** Typed for expo-only APIs such as the migrator; repositories take the driver-neutral `db`. */
export const expoDb = drizzle(sqlite, { schema });
const db: Db = expoDb;

/** Context for repository calls from the app. */
export const data: DataContext = {
  db,
  newId: createIdGenerator((length) => getRandomValues(new Uint8Array(length))),
  now: () => Date.now(),
};
