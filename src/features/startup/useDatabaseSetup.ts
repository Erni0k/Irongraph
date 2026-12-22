import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import { useEffect, useState } from 'react';

import { bundledLibrary } from '@/db/bundledLibrary';
import { data, expoDb } from '@/db/client';
import migrations from '@/db/migrations/migrations';
import { seedDatabase } from '@/db/seed';
import { workoutActions } from '@/features/workout/workoutStore';

export type DatabaseSetup =
  { status: 'loading' } | { status: 'ready' } | { status: 'error'; error: Error };

const toError = (value: unknown) => (value instanceof Error ? value : new Error(String(value)));

/** Migrates the database, seeds first-launch and upgrade data, and picks up a live workout. */
export function useDatabaseSetup(): DatabaseSetup {
  const migration = useMigrations(expoDb, migrations);
  const [seed, setSeed] = useState<DatabaseSetup>({ status: 'loading' });

  useEffect(() => {
    if (!migration.success) {
      return;
    }
    let active = true;
    seedDatabase(data, bundledLibrary)
      .then(() => workoutActions.resume())
      .then(
        () => active && setSeed({ status: 'ready' }),
        (error: unknown) => active && setSeed({ status: 'error', error: toError(error) }),
      );
    return () => {
      active = false;
    };
  }, [migration.success]);

  if (migration.error) {
    return { status: 'error', error: migration.error };
  }
  return seed;
}
