import { relations } from 'drizzle-orm';

import { exercises } from './exercises';
import { folders, planExercises, plans, planSets } from './plans';
import { workoutExercises, workouts, workoutSets } from './workouts';

// Relations only shape nested reads (`db.query`); they add nothing to the SQL schema.

export const folderRelations = relations(folders, ({ many }) => ({
  plans: many(plans),
}));

export const planRelations = relations(plans, ({ one, many }) => ({
  folder: one(folders, { fields: [plans.folderId], references: [folders.id] }),
  exercises: many(planExercises),
}));

export const planExerciseRelations = relations(planExercises, ({ one, many }) => ({
  plan: one(plans, { fields: [planExercises.planId], references: [plans.id] }),
  exercise: one(exercises, { fields: [planExercises.exerciseId], references: [exercises.id] }),
  sets: many(planSets),
}));

export const planSetRelations = relations(planSets, ({ one }) => ({
  planExercise: one(planExercises, {
    fields: [planSets.planExerciseId],
    references: [planExercises.id],
  }),
}));

export const workoutRelations = relations(workouts, ({ one, many }) => ({
  plan: one(plans, { fields: [workouts.planId], references: [plans.id] }),
  exercises: many(workoutExercises),
}));

export const workoutExerciseRelations = relations(workoutExercises, ({ one, many }) => ({
  workout: one(workouts, { fields: [workoutExercises.workoutId], references: [workouts.id] }),
  exercise: one(exercises, { fields: [workoutExercises.exerciseId], references: [exercises.id] }),
  sets: many(workoutSets),
}));

export const workoutSetRelations = relations(workoutSets, ({ one }) => ({
  workoutExercise: one(workoutExercises, {
    fields: [workoutSets.workoutExerciseId],
    references: [workoutExercises.id],
  }),
}));
