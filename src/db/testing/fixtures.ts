import type { ExerciseType } from '@/lib/exerciseCatalog';
import { emptyPlannedSet, type PlannedExercise, type PlannedSet } from '@/lib/planContent';
import { newSet, type LoggedExercise, type SetValues } from '@/lib/workoutContent';

import { createCustomExercise, type Exercise } from '../repositories/exercises';
import type { DataContext } from '../repositories/context';
import {
  finishWorkout,
  saveWorkoutContent,
  startWorkout,
  type Workout,
} from '../repositories/workouts';
import type { TestContext } from './testDatabase';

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

/** A logged exercise with no superset, rest or note unless given; sets are open and empty. */
export function makeLoggedExercise(
  ctx: DataContext,
  exerciseId: string,
  {
    sets = [],
    ...fields
  }: Partial<Omit<LoggedExercise, 'id' | 'exerciseId' | 'sets'>> & {
    sets?: Partial<SetValues>[];
  } = {},
): LoggedExercise {
  return {
    id: ctx.newId(),
    exerciseId,
    supersetGroup: null,
    restSeconds: null,
    note: null,
    ...fields,
    sets: sets.map((set) => newSet(ctx.newId(), set)),
  };
}

/** Starts a workout with the given content and finishes it an hour later. */
export function logWorkout(
  ctx: TestContext,
  name: string,
  exercises: readonly LoggedExercise[],
): Workout {
  const workout = startWorkout(ctx, { name });
  saveWorkoutContent(ctx, workout.id, [], exercises);
  ctx.advance(60 * 60 * 1000);
  finishWorkout(ctx, workout.id);
  return workout;
}
