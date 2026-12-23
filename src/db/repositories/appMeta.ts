import { eq } from 'drizzle-orm';

import type { Db } from '../database';
import { appMeta } from '../schema';

export const META_KEYS = {
  /** Version of the bundled exercise library last seeded into this database. */
  exerciseLibraryVersion: 'exercise_library_version',
  /** Set once the default dashboard was created, so deleting every tile sticks. */
  dashboardSeeded: 'dashboard_seeded',
  /** The rest running in the active workout, as JSON; survives the app being killed. */
  restTimer: 'rest_timer',
  /** Set once the app asked to show notifications, so it asks only at the first workout. */
  notificationsAsked: 'notifications_asked',
  /** Where backups go and how the last one went, as JSON (see `BackupStatus`). */
  backup: 'backup',
} as const;

export type MetaKey = (typeof META_KEYS)[keyof typeof META_KEYS];

export function getMeta(db: Db, key: MetaKey): string | null {
  return (
    db.select({ value: appMeta.value }).from(appMeta).where(eq(appMeta.key, key)).get()?.value ??
    null
  );
}

export function setMeta(db: Db, key: MetaKey, value: string): void {
  db.insert(appMeta)
    .values({ key, value })
    .onConflictDoUpdate({ target: appMeta.key, set: { value } })
    .run();
}
