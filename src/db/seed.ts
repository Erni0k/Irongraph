import { DEFAULT_DASHBOARD_TILES } from '@/lib/dashboardTiles';
import { defaultExerciseType } from '@/lib/defaultExerciseType';
import type { LibraryExercise, LibrarySource } from '@/lib/exerciseLibrary';

import type { Db } from './database';
import { getMeta, META_KEYS, setMeta } from './repositories/appMeta';
import { inTransaction, type DataContext } from './repositories/context';
import { addTile } from './repositories/dashboardTiles';
import { exercises } from './schema';

/** Rows per INSERT; keeps every statement far below SQLite's bound-parameter limit. */
const INSERT_CHUNK = 100;

export type SeedResult = {
  /** Library exercises added by this run (0 when the library was up to date). */
  exercisesAdded: number;
  dashboardCreated: boolean;
};

/** Whether the library bundled with the app is newer than the one in the database. */
export function isLibrarySeedNeeded(db: Db, bundledVersion: number): boolean {
  const stored = Number(getMeta(db, META_KEYS.exerciseLibraryVersion) ?? 0);
  // An unreadable stored version re-runs the seed, which is safe: it only adds missing rows.
  return Number.isNaN(stored) || stored < bundledVersion;
}

function toRow(exercise: LibraryExercise, ctx: DataContext, now: number) {
  return {
    id: ctx.newId(),
    source: 'library' as const,
    libraryId: exercise.id,
    name: exercise.name,
    type: defaultExerciseType(exercise),
    primaryMuscles: exercise.primaryMuscles,
    secondaryMuscles: exercise.secondaryMuscles,
    equipment: exercise.equipment,
    category: exercise.category,
    instructions: exercise.instructions,
    createdAt: now,
    updatedAt: now,
  };
}

/**
 * Adds library exercises that are not in the database yet. Existing rows are never touched,
 * so the user's changes (type, note, rest, archive) survive library updates.
 */
export function seedLibrary(
  ctx: DataContext,
  library: readonly LibraryExercise[],
  version: number,
): number {
  const now = ctx.now();
  let added = 0;
  for (let start = 0; start < library.length; start += INSERT_CHUNK) {
    const rows = library
      .slice(start, start + INSERT_CHUNK)
      .map((exercise) => toRow(exercise, ctx, now));
    added += ctx.db
      .insert(exercises)
      .values(rows)
      .onConflictDoNothing({ target: exercises.libraryId })
      .returning({ id: exercises.id })
      .all().length;
  }
  setMeta(ctx.db, META_KEYS.exerciseLibraryVersion, String(version));
  return added;
}

/** Creates the default dashboard once; a user who removes every tile keeps an empty one. */
function seedDashboard(ctx: DataContext): boolean {
  if (getMeta(ctx.db, META_KEYS.dashboardSeeded) !== null) {
    return false;
  }
  for (const type of DEFAULT_DASHBOARD_TILES) {
    addTile(ctx, type);
  }
  setMeta(ctx.db, META_KEYS.dashboardSeeded, '1');
  return true;
}

/**
 * First-launch and upgrade data, in one transaction and safe to run on every launch.
 * The library is only loaded when its version is newer than the stored one, so the large data
 * file is not evaluated on normal launches.
 */
export async function seedDatabase(ctx: DataContext, source: LibrarySource): Promise<SeedResult> {
  const library = isLibrarySeedNeeded(ctx.db, source.version) ? await source.load() : null;
  return inTransaction(ctx, (tx) => ({
    exercisesAdded: library === null ? 0 : seedLibrary(tx, library, source.version),
    dashboardCreated: seedDashboard(tx),
  }));
}
