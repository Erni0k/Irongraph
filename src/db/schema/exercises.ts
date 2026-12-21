// Relative imports: drizzle-kit loads this file without the app's `@/` alias.
import { index, integer, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';

import { CATEGORIES, EQUIPMENT, EXERCISE_TYPES, type Muscle } from '../../lib/exerciseCatalog';
import { id, timestamps } from './columns';

export const EXERCISE_SOURCES = ['library', 'custom'] as const;

export const exercises = sqliteTable(
  'exercises',
  {
    id: id(),
    source: text('source', { enum: EXERCISE_SOURCES }).notNull(),
    /** Stable id in the bundled library; null for custom exercises. */
    libraryId: text('library_id'),
    name: text('name').notNull(),
    type: text('type', { enum: EXERCISE_TYPES }).notNull(),
    primaryMuscles: text('primary_muscles', { mode: 'json' }).$type<Muscle[]>().notNull(),
    secondaryMuscles: text('secondary_muscles', { mode: 'json' }).$type<Muscle[]>().notNull(),
    equipment: text('equipment', { enum: EQUIPMENT }),
    category: text('category', { enum: CATEGORIES }),
    instructions: text('instructions', { mode: 'json' }).$type<string[]>().notNull(),
    /** Pinned note shown on every workout with this exercise, e.g. "seat on 4". */
    note: text('note'),
    /** Rest after a set; null falls back to the settings default. */
    restSeconds: integer('rest_seconds'),
    /** Archived exercises are hidden from pickers; their history stays. */
    archived: integer('archived', { mode: 'boolean' }).notNull().default(false),
    ...timestamps(),
  },
  (table) => [
    uniqueIndex('exercises_library_id_unique').on(table.libraryId),
    index('exercises_archived_name_idx').on(table.archived, table.name),
  ],
);
