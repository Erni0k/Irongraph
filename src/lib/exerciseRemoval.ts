import type { ExerciseSource } from './exerciseCatalog';

export type ExerciseRemoval = 'delete' | 'archive';

/**
 * How an exercise is removed (SPEC §4): an unused custom exercise is deleted, anything else
 * (library exercises, or exercises in a workout or plan) is archived so history stays.
 */
export function exerciseRemoval(
  exercise: { source: ExerciseSource },
  inUse: boolean,
): ExerciseRemoval {
  return exercise.source === 'custom' && !inUse ? 'delete' : 'archive';
}
