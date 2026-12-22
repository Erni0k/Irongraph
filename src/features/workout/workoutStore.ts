import { useStore } from 'zustand';

import { data } from '@/db/client';

import { createWorkoutStore, type WorkoutActions, type WorkoutState } from './createWorkoutStore';

/** The app's live workout. Idle until `resume` runs once the database is ready. */
export const workoutStore = createWorkoutStore(data);

/** Actions never change, so components may call them without subscribing. */
export const workoutActions: WorkoutActions = workoutStore.getState();

export const useWorkoutState = <T>(select: (state: WorkoutState) => T): T =>
  useStore(workoutStore, select);
