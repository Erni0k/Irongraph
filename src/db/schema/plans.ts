// Relative imports: drizzle-kit loads this file without the app's `@/` alias.
import { index, integer, real, sqliteTable, text } from 'drizzle-orm/sqlite-core';

import { SET_TYPES } from '../../lib/exerciseCatalog';
import { id, position, timestamps } from './columns';
import { exercises } from './exercises';

export const folders = sqliteTable('folders', {
  id: id(),
  name: text('name').notNull(),
  position: position(),
  ...timestamps(),
});

/**
 * A plan is a plain ordered list of exercises (SPEC §5). A schedule arrives later as its own
 * table keyed by `plan_id`, so adding it never rewrites this one.
 */
export const plans = sqliteTable(
  'plans',
  {
    id: id(),
    /** Null when the plan sits outside any folder. Deleting a folder keeps its plans. */
    folderId: text('folder_id').references(() => folders.id, { onDelete: 'set null' }),
    name: text('name').notNull(),
    note: text('note'),
    position: position(),
    ...timestamps(),
  },
  (table) => [index('plans_folder_position_idx').on(table.folderId, table.position)],
);

export const planExercises = sqliteTable(
  'plan_exercises',
  {
    id: id(),
    planId: text('plan_id')
      .notNull()
      .references(() => plans.id, { onDelete: 'cascade' }),
    exerciseId: text('exercise_id')
      .notNull()
      .references(() => exercises.id, { onDelete: 'restrict' }),
    position: position(),
    /** Exercises of one plan sharing a group number form a superset. */
    supersetGroup: integer('superset_group'),
    /** Overrides the exercise's default rest; null falls back to it. */
    restSeconds: integer('rest_seconds'),
    note: text('note'),
  },
  (table) => [
    index('plan_exercises_plan_position_idx').on(table.planId, table.position),
    index('plan_exercises_exercise_idx').on(table.exerciseId),
  ],
);

/** Planned sets; every target is optional (SPEC §5). */
export const planSets = sqliteTable(
  'plan_sets',
  {
    id: id(),
    planExerciseId: text('plan_exercise_id')
      .notNull()
      .references(() => planExercises.id, { onDelete: 'cascade' }),
    position: position(),
    setType: text('set_type', { enum: SET_TYPES }).notNull().default('normal'),
    targetReps: integer('target_reps'),
    /** Kilograms; negative is assistance for body-weight exercises. */
    targetWeightKg: real('target_weight_kg'),
    targetDurationS: integer('target_duration_s'),
    targetDistanceM: real('target_distance_m'),
  },
  (table) => [index('plan_sets_exercise_position_idx').on(table.planExerciseId, table.position)],
);
