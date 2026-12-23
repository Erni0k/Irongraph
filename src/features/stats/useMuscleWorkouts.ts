import { useIsFocused } from 'expo-router';

import { data } from '@/db/client';
import { listMuscleWorkouts } from '@/db/repositories/muscleWorkouts';
import { exercises, workouts } from '@/db/schema';
import { useLiveRead } from '@/db/useLiveRead';
import type { MuscleWorkout } from '@/lib/muscleStats';

// Every change to a finished workout touches `workouts` (see `saveWorkoutContent`).
const TABLES = [workouts, exercises];

/** The muscles every finished workout trained, oldest first. Read again only while in front. */
export function useMuscleWorkouts(): MuscleWorkout[] {
  return useLiveRead(() => listMuscleWorkouts(data.db), TABLES, [], { paused: !useIsFocused() });
}
