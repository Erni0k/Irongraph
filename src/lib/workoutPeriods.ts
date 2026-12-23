import { DAYS_PER_WEEK, firstDayOf, mondayOf, type Day, type Month, type Week } from './calendar';

/** Any view of a finished workout that knows the day it started on. */
type DatedWorkout = { day: Day };

/** The workouts from `first` up to and including `last`. */
export const workoutsBetween = <W extends DatedWorkout>(
  workouts: readonly W[],
  first: Day,
  last: Day,
): W[] => workouts.filter(({ day }) => day >= first && day <= last);

export const workoutsInWeek = <W extends DatedWorkout>(workouts: readonly W[], week: Week): W[] =>
  workoutsBetween(workouts, mondayOf(week), mondayOf(week + 1) - 1);

export const workoutsInMonth = <W extends DatedWorkout>(
  workouts: readonly W[],
  month: Month,
): W[] => workoutsBetween(workouts, firstDayOf(month), firstDayOf(month + 1) - 1);

const lastWeekStart = (today: Day): Day => today - DAYS_PER_WEEK + 1;

/** The workouts of the last seven days, today included. */
export const workoutsInLastWeek = <W extends DatedWorkout>(
  workouts: readonly W[],
  today: Day,
): W[] => workoutsBetween(workouts, lastWeekStart(today), today);

/** The volume in kilograms on each of the last seven days, today last. */
export function dailyVolumes(
  workouts: readonly (DatedWorkout & { volumeKg: number })[],
  today: Day,
): number[] {
  const volumes = Array.from({ length: DAYS_PER_WEEK }, () => 0);
  for (const { day, volumeKg } of workoutsInLastWeek(workouts, today)) {
    volumes[day - lastWeekStart(today)]! += volumeKg;
  }
  return volumes;
}
