import { useIsFocused } from 'expo-router';

import { data } from '@/db/client';
import { listFinishedWorkouts, type WorkoutSummary } from '@/db/repositories/workouts';
import { exercises, workouts } from '@/db/schema';
import { useLiveRead } from '@/db/useLiveRead';
import { dayOf, firstIndexByDay, type Day } from '@/lib/calendar';

/** A finished workout and the day it started on. */
export type HistoryWorkout = WorkoutSummary & { day: Day };

export type History = {
  /** Finished workouts, newest first. */
  workouts: readonly HistoryWorkout[];
  /** Where the workouts of each training day start in `workouts`. */
  indexByDay: ReadonlyMap<Day, number>;
};

// Every change to a finished workout touches `workouts` (see `saveWorkoutContent`), and volume
// depends on the type of its exercises.
const HISTORY_TABLES = [workouts, exercises];

function readHistory(): History {
  const list = listFinishedWorkouts(data.db).map((workout) => ({
    ...workout,
    day: dayOf(workout.startedAt),
  }));
  return { workouts: list, indexByDay: firstIndexByDay(list.map(({ day }) => day)) };
}

/** The whole history. It is read again only in front: typing in a live workout changes it. */
export function useHistory(): History {
  const paused = !useIsFocused();
  return useLiveRead(readHistory, HISTORY_TABLES, [], { paused });
}
