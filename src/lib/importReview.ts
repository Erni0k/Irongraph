import type { ExerciseType, Muscle } from './exerciseCatalog';
import type { ExerciseDraft } from './exerciseDraft';
import { equipmentInName, type ExerciseMatch, type MatchableExercise } from './exerciseMatching';
import { MAX_EXERCISE_NAME_LENGTH, truncateName } from './names';
import { fittingTypes, setsByName, type ImportedWorkout } from './workoutImport';

/** An exercise name of an imported file and what it stands for. */
export type NameReview<E> = {
  name: string;
  setCount: number;
  /** The types of exercise that can hold its sets, the best guess first. */
  types: readonly ExerciseType[];
  match: ExerciseMatch<E>;
};

type ReviewContext<E> = {
  /** Every exercise by id, archived ones included. */
  exercises: ReadonlyMap<string, E>;
  /** Exercise ids by name, as the user decided before. */
  remembered: ReadonlyMap<string, string>;
  match: (name: string, types: readonly ExerciseType[]) => ExerciseMatch<E>;
};

/**
 * Finds the exercise for every name in the workouts. What the user decided comes first, unless
 * the exercise was changed since to a type that cannot hold the sets.
 */
export function reviewNames<E extends MatchableExercise>(
  workouts: readonly ImportedWorkout[],
  { exercises, remembered, match }: ReviewContext<E>,
): NameReview<E>[] {
  return [...setsByName(workouts)].map(([name, sets]) => {
    const types = fittingTypes(sets);
    const decided = exercises.get(remembered.get(name) ?? '');
    return {
      name,
      setCount: sets.length,
      types,
      match:
        decided !== undefined && types.includes(decided.type)
          ? { certainty: 'sure', exercise: decided }
          : match(name, types),
    };
  });
}

/** A custom exercise for an imported name: the best type, and the muscles of the closest one. */
export const importedExerciseDraft = (
  name: string,
  [type = 'weight_reps']: readonly ExerciseType[],
  closest: { primaryMuscles: readonly Muscle[]; secondaryMuscles: readonly Muscle[] } | null,
): ExerciseDraft => ({
  name: truncateName(name, MAX_EXERCISE_NAME_LENGTH),
  type,
  primaryMuscles: closest?.primaryMuscles ?? [],
  secondaryMuscles: closest?.secondaryMuscles ?? [],
  equipment: equipmentInName(name),
});
