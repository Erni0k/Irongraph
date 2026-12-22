import { useIsFocused } from 'expo-router';

import { data } from '@/db/client';
import { listFinishedWorkouts, type WorkoutSummary } from '@/db/repositories/workouts';
import { exercises, workouts } from '@/db/schema';
import { useLiveRead } from '@/db/useLiveRead';
import { firstIndexByDay, type Day } from '@/lib/calendar';

export type History = {
  /** Finished workouts, newest first. */
  workouts: readonly WorkoutSummary[];
  /** Where the workouts of each training day start in `workouts`. */
  indexByDay: ReadonlyMap<Day, number>;
};

// Every change to a finished workout touches `workouts` (see `saveWorkoutContent`), and volume
// depends on the type of its exercises.
const HISTORY_TABLES = [workouts, exercises];

function readHistory(): History {
  const list = listFinishedWorkouts(data.db);
  return {
    workouts: list,
    indexByDay: firstIndexByDay(list.map((workout) => workout.startedAt)),
  };
}

/** The whole history. It is read again only in front: typing in a live workout changes it. */
export function useHistory(): History {
  const paused = !useIsFocused();
  return useLiveRead(readHistory, HISTORY_TABLES, [], { paused });
}
