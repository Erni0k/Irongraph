import type { ExerciseType } from '@/lib/exerciseCatalog';

import { createCustomExercise, type Exercise } from '../repositories/exercises';
import type { DataContext } from '../repositories/context';

/** A synthetic custom exercise for tests. */
export function makeExercise(
  ctx: DataContext,
  name: string,
  type: ExerciseType = 'weight_reps',
): Exercise {
  return createCustomExercise(ctx, {
    name,
    type,
    primaryMuscles: ['chest'],
    secondaryMuscles: ['triceps'],
    equipment: 'barbell',
  });
}
