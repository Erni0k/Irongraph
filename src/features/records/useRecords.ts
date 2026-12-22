import { useIsFocused } from 'expo-router';

import { data } from '@/db/client';
import { listWorkoutRecords, type BrokenRecords } from '@/db/repositories/records';
import {
  listExerciseHistory,
  type ExerciseOccurrence,
  type FinishedWorkoutDetail,
} from '@/db/repositories/workouts';
import { exercises, workouts } from '@/db/schema';
import { useLiveRead } from '@/db/useLiveRead';
import { useSetting } from '@/features/settings/useSettings';

// Every change to a finished workout touches `workouts` (see `saveWorkoutContent`). Typing a
// note in the live workout does too, so screens left open behind it wait until they are back.
const HISTORY_TABLES = [workouts];
const RECORD_TABLES = [workouts, exercises];

/** The records a finished workout broke, by exercise; live. */
export function useWorkoutRecords(workout: FinishedWorkoutDetail): BrokenRecords[] {
  const [formula] = useSetting('e1rmFormula');
  return useLiveRead(
    () => listWorkoutRecords(data.db, workout, formula),
    RECORD_TABLES,
    [workout, formula],
    { paused: !useIsFocused() },
  );
}

/** Every time the exercise was done, newest first; live. */
export function useExerciseHistory(exerciseId: string): ExerciseOccurrence[] {
  return useLiveRead(() => listExerciseHistory(data.db, exerciseId), HISTORY_TABLES, [exerciseId], {
    paused: !useIsFocused(),
  });
}
