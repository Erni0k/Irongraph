import { eq } from 'drizzle-orm';

import type { Db } from '../database';
import { importExerciseMappings, type IMPORT_SOURCES } from '../schema';
import type { DataContext } from './context';

export type ImportSource = (typeof IMPORT_SOURCES)[number];

/** Remembered matches for a source: imported exercise name → exercise id. */
export function getImportMappings(db: Db, source: ImportSource): Map<string, string> {
  const rows = db
    .select({
      name: importExerciseMappings.sourceName,
      exerciseId: importExerciseMappings.exerciseId,
    })
    .from(importExerciseMappings)
    .where(eq(importExerciseMappings.source, source))
    .all();
  return new Map(rows.map((row) => [row.name, row.exerciseId]));
}

/** Remembers (or changes) which exercise an imported name maps to. */
export function saveImportMapping(
  ctx: DataContext,
  source: ImportSource,
  sourceName: string,
  exerciseId: string,
): void {
  const now = ctx.now();
  ctx.db
    .insert(importExerciseMappings)
    .values({ source, sourceName, exerciseId, createdAt: now, updatedAt: now })
    .onConflictDoUpdate({
      target: [importExerciseMappings.source, importExerciseMappings.sourceName],
      set: { exerciseId, updatedAt: now },
    })
    .run();
}
