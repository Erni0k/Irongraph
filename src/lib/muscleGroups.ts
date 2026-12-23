import type { Muscle } from './exerciseCatalog';

/** Coarse body parts for the distribution chart, in the order they go around it. */
export const MUSCLE_GROUPS = ['chest', 'shoulders', 'arms', 'legs', 'core', 'back'] as const;
export type MuscleGroup = (typeof MUSCLE_GROUPS)[number];

export const MUSCLE_GROUP_OF: Record<Muscle, MuscleGroup> = {
  abdominals: 'core',
  abductors: 'legs',
  adductors: 'legs',
  biceps: 'arms',
  calves: 'legs',
  chest: 'chest',
  forearms: 'arms',
  glutes: 'legs',
  hamstrings: 'legs',
  lats: 'back',
  lower_back: 'back',
  middle_back: 'back',
  neck: 'shoulders',
  quadriceps: 'legs',
  shoulders: 'shoulders',
  traps: 'back',
  triceps: 'arms',
};
