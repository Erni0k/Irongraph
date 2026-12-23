// Relative imports: drizzle-kit loads this file without the app's `@/` alias.
import { index, integer, primaryKey, real, sqliteTable, text } from 'drizzle-orm/sqlite-core';

import { TILE_TYPES } from '../../lib/dashboardTiles';
import { IMPORT_SOURCES } from '../../lib/importSources';
import { TILE_SIZES } from '../../lib/tileGrid';
import { id, position, timestamps } from './columns';
import { exercises } from './exercises';

export const bodyWeightEntries = sqliteTable(
  'body_weight_entries',
  {
    id: id(),
    weightKg: real('weight_kg').notNull(),
    measuredAt: integer('measured_at').notNull(),
    ...timestamps(),
  },
  (table) => [index('body_weight_entries_measured_idx').on(table.measuredAt)],
);

export const dashboardTiles = sqliteTable('dashboard_tiles', {
  id: id(),
  type: text('type', { enum: TILE_TYPES }).notNull(),
  size: text('size', { enum: TILE_SIZES }).notNull(),
  position: position(),
  /** Per-type options as JSON (see `TileConfig`); null for types without options. */
  config: text('config', { mode: 'json' }).$type<unknown>(),
  ...timestamps(),
});

/** One row per changed setting, value as JSON. Missing keys use the defaults in code. */
export const settings = sqliteTable('settings', {
  key: text('key').primaryKey(),
  value: text('value').notNull(),
  updatedAt: integer('updated_at').notNull(),
});

/** Remembered matches of imported exercise names, so the next import does not ask again. */
export const importExerciseMappings = sqliteTable(
  'import_exercise_mappings',
  {
    source: text('source', { enum: IMPORT_SOURCES }).notNull(),
    sourceName: text('source_name').notNull(),
    exerciseId: text('exercise_id')
      .notNull()
      .references(() => exercises.id, { onDelete: 'cascade' }),
    ...timestamps(),
  },
  (table) => [primaryKey({ columns: [table.source, table.sourceName] })],
);

/** Internal bookkeeping such as the version of the seeded exercise library. */
export const appMeta = sqliteTable('app_meta', {
  key: text('key').primaryKey(),
  value: text('value').notNull(),
});
