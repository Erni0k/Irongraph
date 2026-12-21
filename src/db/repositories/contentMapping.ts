import type { PlanDetail, PlanExerciseDraft, PlanSet, PlanSetDraft } from './plans';
import type { SetValues, WorkoutDetail, WorkoutExerciseDraft } from './workouts';

/**
 * The one place that maps plan content to workout content and back (SPEC §5): a plan's
 * targets become the values to tick off, and logged values become targets ("Save as plan").
 */

type EntryFields = Pick<PlanExerciseDraft, 'exerciseId' | 'supersetGroup' | 'restSeconds' | 'note'>;

/** Fields an exercise entry carries unchanged between plans and workouts. */
const entryFields = ({ exerciseId, supersetGroup, restSeconds, note }: EntryFields) => ({
  exerciseId,
  supersetGroup,
  restSeconds,
  note,
});

const setValuesFromTargets = (set: PlanSetDraft): SetValues => ({
  setType: set.setType,
  weightKg: set.targetWeightKg ?? null,
  reps: set.targetReps ?? null,
  durationS: set.targetDurationS ?? null,
  distanceM: set.targetDistanceM ?? null,
});

const targetsFromSetValues = (set: SetValues): PlanSetDraft => ({
  setType: set.setType,
  targetWeightKg: set.weightKg ?? null,
  targetReps: set.reps ?? null,
  targetDurationS: set.durationS ?? null,
  targetDistanceM: set.distanceM ?? null,
});

const planSetDraft = ({
  setType,
  targetReps,
  targetWeightKg,
  targetDurationS,
  targetDistanceM,
}: PlanSet): PlanSetDraft => ({
  setType,
  targetReps,
  targetWeightKg,
  targetDurationS,
  targetDistanceM,
});

/** Plan content as drafts, e.g. to duplicate it or to edit it in memory. */
export const planToPlanDrafts = (plan: PlanDetail): PlanExerciseDraft[] =>
  plan.exercises.map((entry) => ({ ...entryFields(entry), sets: entry.sets.map(planSetDraft) }));

export const planToWorkoutDrafts = (plan: PlanDetail): WorkoutExerciseDraft[] =>
  plan.exercises.map((entry) => ({
    ...entryFields(entry),
    sets: entry.sets.map(setValuesFromTargets),
  }));

export const workoutToPlanDrafts = (workout: WorkoutDetail): PlanExerciseDraft[] =>
  workout.exercises.map((entry) => ({
    ...entryFields(entry),
    sets: entry.sets.map(targetsFromSetValues),
  }));
