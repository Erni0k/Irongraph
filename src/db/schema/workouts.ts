// Relative imports: drizzle-kit loads this file without the app's `@/` alias.
import { sql } from 'drizzle-orm';
import { index, integer, real, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';

import { SET_TYPES } from '../../lib/exerciseCatalog';
import { id, position, timestamps } from './columns';
import { exercises } from './exercises';
import { plans } from './plans';

export const WORKOUT_STATUSES = ['active', 'finished'] as const;

export const workouts = sqliteTable(
  'workouts',
  {
    id: id(),
    /** The plan it was started from; history stays when the plan is deleted. */
    planId: text('plan_id').references(() => plans.id, { onDelete: 'set null' }),
    /** Copied from the plan at start, so renaming or deleting the plan keeps history intact. */
    name: text('name').notNull(),
    status: text('status', { enum: WORKOUT_STATUSES }).notNull(),
    startedAt: integer('started_at').notNull(),
    /** Always set by finishing; reads treat a finished workout without one as ending at its start. */
    endedAt: integer('ended_at'),
    note: text('note'),
    ...timestamps(),
  },
  (table) => [
    index('workouts_status_started_idx').on(table.status, table.startedAt),
    // At most one workout can be in progress.
    uniqueIndex('workouts_single_active_unique')
      .on(table.status)
      .where(sql`${table.status} = 'active'`),
  ],
);

export const workoutExercises = sqliteTable(
  'workout_exercises',
  {
    id: id(),
    workoutId: text('workout_id')
      .notNull()
      .references(() => workouts.id, { onDelete: 'cascade' }),
    exerciseId: text('exercise_id')
      .notNull()
      .references(() => exercises.id, { onDelete: 'restrict' }),
    position: position(),
    supersetGroup: integer('superset_group'),
    /** Rest taken from the plan at start; null falls back to the exercise and then settings. */
    restSeconds: integer('rest_seconds'),
    /** Note for this workout only; the pinned note lives on the exercise. */
    note: text('note'),
  },
  (table) => [
    index('workout_exercises_workout_position_idx').on(table.workoutId, table.position),
    // Exercise history and stats: every occurrence of an exercise, joined to workouts by date.
    index('workout_exercises_exercise_workout_idx').on(table.exerciseId, table.workoutId),
  ],
);

/**
 * A logged set. Only the columns of the exercise's type are filled (SPEC §4); for
 * `bodyweight_reps`, `weight_kg` is the added load, negative for assistance.
 */
export const workoutSets = sqliteTable(
  'workout_sets',
  {
    id: id(),
    workoutExerciseId: text('workout_exercise_id')
      .notNull()
      .references(() => workoutExercises.id, { onDelete: 'cascade' }),
    position: position(),
    setType: text('set_type', { enum: SET_TYPES }).notNull().default('normal'),
    weightKg: real('weight_kg'),
    reps: integer('reps'),
    durationS: integer('duration_s'),
    distanceM: real('distance_m'),
    rpe: real('rpe'),
    /**
     * When the set was ticked off; null while it is not done. In a finished workout only that
     * difference counts: editing its date leaves these times alone, and `position` gives the order.
     */
    completedAt: integer('completed_at'),
  },
  (table) => [
    index('workout_sets_exercise_position_idx').on(table.workoutExerciseId, table.position),
  ],
);
