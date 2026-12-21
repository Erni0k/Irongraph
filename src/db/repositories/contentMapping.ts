import { plannedExercise, type PlannedExercise, type PlannedSet } from '@/lib/planContent';

import type { PlanDetail } from './plans';
import type { SetValues, WorkoutDetail, WorkoutExerciseDraft, WorkoutSet } from './workouts';

/**
 * The one place that maps plan content to workout content and back (SPEC §5): a plan's
 * targets become the values to tick off, and logged values become targets ("Save as plan").
 */

const setValuesFromTargets = (set: PlannedSet): SetValues => ({
  setType: set.setType,
  weightKg: set.targetWeightKg,
  reps: set.targetReps,
  durationS: set.targetDurationS,
  distanceM: set.targetDistanceM,
});

const targetsFromSetValues = (set: WorkoutSet): PlannedSet => ({
  setType: set.setType,
  targetWeightKg: set.weightKg,
  targetReps: set.reps,
  targetDurationS: set.durationS,
  targetDistanceM: set.distanceM,
});

/** A plan's stored content, e.g. to duplicate it or to edit it in memory. */
export const planContent = (plan: PlanDetail): PlannedExercise[] =>
  plan.exercises.map(plannedExercise);

export const planToWorkoutDrafts = (plan: PlanDetail): WorkoutExerciseDraft[] =>
  planContent(plan).map(({ sets, ...entry }) => ({
    ...entry,
    sets: sets.map(setValuesFromTargets),
  }));

export const workoutToPlanContent = (workout: WorkoutDetail): PlannedExercise[] =>
  workout.exercises.map((entry) =>
    plannedExercise({ ...entry, sets: entry.sets.map(targetsFromSetValues) }),
  );
