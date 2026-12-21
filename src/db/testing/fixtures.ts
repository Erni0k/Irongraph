import type { ExerciseType } from '@/lib/exerciseCatalog';
import { emptyPlannedSet, type PlannedExercise, type PlannedSet } from '@/lib/planContent';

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

/** A planned set with every target empty unless given. */
export function makePlannedSet(set: Partial<PlannedSet> = {}): PlannedSet {
  return { ...emptyPlannedSet(), ...set };
}

/** A planned exercise with no superset, rest override or note unless given. */
export function makePlannedExercise(
  exerciseId: string,
  {
    sets = [],
    ...fields
  }: Partial<Omit<PlannedExercise, 'exerciseId' | 'sets'>> & { sets?: Partial<PlannedSet>[] } = {},
): PlannedExercise {
  return {
    exerciseId,
    supersetGroup: null,
    restSeconds: null,
    note: null,
    ...fields,
    sets: sets.map(makePlannedSet),
  };
}
