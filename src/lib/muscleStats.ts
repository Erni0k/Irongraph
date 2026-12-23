import { firstDayOf, mondayOf, monthOf, weekOf, type Day, type Month, type Week } from './calendar';
import { MUSCLES, type Muscle } from './exerciseCatalog';
import { MUSCLE_GROUP_OF, MUSCLE_GROUPS, type MuscleGroup } from './muscleGroups';

/** What a working set counts for a muscle the exercise is for, and for one that assists. */
const PRIMARY_CREDIT = 1;
const SECONDARY_CREDIT = 0.5;

export type ExerciseMuscles = {
  primaryMuscles: readonly Muscle[];
  secondaryMuscles: readonly Muscle[];
};

/** An exercise of a workout with how many working sets it got. */
export type MuscleWork = { muscles: ExerciseMuscles; workingSets: number };

/** A finished workout as far as muscles go. */
export type MuscleWorkout = { day: Day; exercises: readonly MuscleWork[] };

export type MuscleSets = Record<Muscle, number>;
export type MuscleGroupSets = Record<MuscleGroup, number>;

/** What one set of the exercise counts for each part of the body it trains (SPEC §9). */
function setCredits<P>(muscles: ExerciseMuscles, partOf: (muscle: Muscle) => P): Map<P, number> {
  const credits = new Map<P, number>();
  muscles.secondaryMuscles.forEach((muscle) => credits.set(partOf(muscle), SECONDARY_CREDIT));
  // Last, because a part that is trained both ways counts in full.
  muscles.primaryMuscles.forEach((muscle) => credits.set(partOf(muscle), PRIMARY_CREDIT));
  return credits;
}

/** Adds up what every set counts for each of `parts`. */
function sumSets<P extends string>(
  workouts: readonly MuscleWorkout[],
  parts: readonly P[],
  partOf: (muscle: Muscle) => P,
): Record<P, number> {
  const totals = Object.fromEntries(parts.map((part) => [part, 0])) as Record<P, number>;
  for (const { exercises } of workouts) {
    for (const { muscles, workingSets } of exercises) {
      for (const [part, credit] of setCredits(muscles, partOf)) {
        totals[part] += credit * workingSets;
      }
    }
  }
  return totals;
}

export const setsPerMuscle = (workouts: readonly MuscleWorkout[]): MuscleSets =>
  sumSets(workouts, MUSCLES, (muscle) => muscle);

/**
 * Like `setsPerMuscle`, with each group taken for one muscle: a set of squats is one set for
 * the legs, no matter how many of their muscles it trains.
 */
export const setsPerMuscleGroup = (workouts: readonly MuscleWorkout[]): MuscleGroupSets =>
  sumSets(workouts, MUSCLE_GROUPS, (muscle) => MUSCLE_GROUP_OF[muscle]);

/** The workouts from `first` up to and including `last`. */
export const workoutsBetween = (
  workouts: readonly MuscleWorkout[],
  first: Day,
  last: Day,
): MuscleWorkout[] => workouts.filter(({ day }) => day >= first && day <= last);

export const workoutsInWeek = (workouts: readonly MuscleWorkout[], week: Week): MuscleWorkout[] =>
  workoutsBetween(workouts, mondayOf(week), mondayOf(week + 1) - 1);

export const workoutsInMonth = (
  workouts: readonly MuscleWorkout[],
  month: Month,
): MuscleWorkout[] => workoutsBetween(workouts, firstDayOf(month), firstDayOf(month + 1) - 1);

/** The muscles with any sets, most trained first. */
export const trainedMuscles = (sets: MuscleSets): Muscle[] =>
  MUSCLES.filter((muscle) => sets[muscle] > 0).sort((a, b) => sets[b] - sets[a]);

/** The sets of the most trained muscle: the top of the scale. */
export const mostSets = (sets: MuscleSets): number => Math.max(...Object.values(sets));

export type MuscleTimeline = {
  /** Months take over once weeks would be too many to tell apart. */
  unit: 'week' | 'month';
  /** The first week or month. */
  start: Week | Month;
  /** The sets of each week or month, up to the last day. */
  periods: MuscleSets[];
};

const PERIOD_OF = { week: weekOf, month: monthOf };
const MAX_DAYS_IN_WEEKS = 366;

/** Sets per muscle over time. Weeks and months at both ends are cut off at `first` and `last`. */
export function muscleTimeline(
  workouts: readonly MuscleWorkout[],
  first: Day,
  last: Day,
): MuscleTimeline {
  const unit = last - first < MAX_DAYS_IN_WEEKS ? 'week' : 'month';
  const periodOf = PERIOD_OF[unit];
  const start = periodOf(first);
  const byPeriod = Array.from({ length: periodOf(last) - start + 1 }, (): MuscleWorkout[] => []);
  for (const workout of workoutsBetween(workouts, first, last)) {
    byPeriod[periodOf(workout.day) - start]!.push(workout);
  }
  return { unit, start, periods: byPeriod.map(setsPerMuscle) };
}

/** Keeps a muscle with half a set apart from one with none. */
const LOWEST_HEAT = 0.25;

/** How bright a part shows next to the most trained one: 0 without sets, up to 1. */
export const heatOf = (sets: number, most: number): number =>
  sets === 0 ? 0 : LOWEST_HEAT + (1 - LOWEST_HEAT) * (sets / most);
