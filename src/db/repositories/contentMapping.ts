import { plannedExercise, type PlannedExercise, type PlannedSet } from '@/lib/planContent';
import {
  newSet,
  setMeasures,
  type FinishedWorkout,
  type LoggedExercise,
  type LoggedSet,
  type WorkoutContent,
} from '@/lib/workoutContent';

import type { PlanDetail } from './plans';
import type { FinishedWorkoutDetail, WorkoutDetail } from './workouts';

/**
 * The one place that maps stored rows to plan and workout content, and one kind of content to
 * the other (SPEC §5): a plan's targets become the values to tick off, and logged values
 * become targets ("Save as plan", "Update plan?").
 */

const setFromTargets = (set: PlannedSet, id: string): LoggedSet =>
  newSet(id, {
    setType: set.setType,
    weightKg: set.targetWeightKg,
    reps: set.targetReps,
    durationS: set.targetDurationS,
    distanceM: set.targetDistanceM,
  });

const targetsFromSet = (set: LoggedSet): PlannedSet => ({
  setType: set.setType,
  targetWeightKg: set.weightKg,
  targetReps: set.reps,
  targetDurationS: set.durationS,
  targetDistanceM: set.distanceM,
});

/** A plan's stored content, e.g. to duplicate it or to edit it in memory. */
export const planContent = (plan: PlanDetail): PlannedExercise[] =>
  plan.exercises.map(plannedExercise);

/** A new workout's content: the plan's exercises with its targets as values to tick off. */
export const planToWorkoutContent = (plan: PlanDetail, newId: () => string): LoggedExercise[] =>
  planContent(plan).map(({ sets, ...entry }) => ({
    ...entry,
    id: newId(),
    sets: sets.map((set) => setFromTargets(set, newId())),
  }));

/** A workout's stored content without row bookkeeping, ready to edit in memory. */
export const workoutContent = (workout: WorkoutDetail): LoggedExercise[] =>
  workout.exercises.map(({ id, exerciseId, supersetGroup, restSeconds, note, sets }) => ({
    id,
    exerciseId,
    supersetGroup,
    restSeconds,
    note,
    sets: sets.map((set) => ({
      id: set.id,
      setType: set.setType,
      ...setMeasures(set),
      rpe: set.rpe,
      completedAt: set.completedAt,
    })),
  }));

/** A finished workout as the editor takes it and `saveWorkoutEdits` stores it. */
export const finishedWorkout = (workout: FinishedWorkoutDetail): FinishedWorkout => ({
  name: workout.name,
  note: workout.note,
  startedAt: workout.startedAt,
  endedAt: workout.endedAt,
  exercises: workoutContent(workout),
});

export const workoutToPlanContent = (content: WorkoutContent): PlannedExercise[] =>
  content.map((entry) => plannedExercise({ ...entry, sets: entry.sets.map(targetsFromSet) }));
