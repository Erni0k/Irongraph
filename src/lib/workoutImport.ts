import type { WorkoutTimes } from './duration';
import { EXERCISE_TYPES, type ExerciseType, type SetType } from './exerciseCatalog';
import { pickMeasures, type SetMeasures } from './setFields';
import { hasRequiredValues } from './setLogging';
import { keepSets, newSet, type FinishedWorkout, type LoggedExercise } from './workoutContent';

/** A set from another app, in stored units; a negative weight is assistance (SPEC §4). */
export type ImportedSet = SetMeasures & { setType: SetType; rpe: number | null };

/** An exercise under the name the other app gave it. */
export type ImportedExercise = {
  name: string;
  /** Neighbours with the same number form a superset. */
  supersetGroup: number | null;
  note: string | null;
  sets: ImportedSet[];
};

/** A finished workout read from another app's file (SPEC §13). */
export type ImportedWorkout = WorkoutTimes & {
  /** Empty when the file has none. */
  name: string;
  note: string | null;
  exercises: ImportedExercise[];
};

/** The sets of every exercise in the workouts, by its name in the file. */
export function setsByName(workouts: readonly ImportedWorkout[]): Map<string, ImportedSet[]> {
  const byName = new Map<string, ImportedSet[]>();
  for (const { name, sets } of workouts.flatMap(({ exercises }) => exercises)) {
    const known = byName.get(name);
    if (known === undefined) {
      byName.set(name, [...sets]);
    } else {
      known.push(...sets);
    }
  }
  return byName;
}

/** Whether the set has a value that an exercise of the type would misread or lose. */
const conflicts = (set: SetMeasures, type: ExerciseType): boolean =>
  // Assistance would count as load.
  (type === 'weight_reps' && set.weightKg !== null && set.weightKg < 0) ||
  (type === 'duration' && set.distanceM !== null);

/**
 * The exercise types that hold most of the sets, the best guess first. Never empty: when the
 * sets have too little in common, any type will do.
 */
export function fittingTypes(sets: readonly SetMeasures[]): readonly ExerciseType[] {
  const fitting = EXERCISE_TYPES.filter(
    (type) =>
      sets.filter((set) => hasRequiredValues(set, type) && !conflicts(set, type)).length * 2 >
      sets.length,
  );
  return fitting.length > 0 ? fitting : EXERCISE_TYPES;
}

/** What an exercise of the type stores of a set (SPEC §4). */
function storedMeasures(set: SetMeasures, type: ExerciseType): Partial<SetMeasures> {
  // No weight is 0 kg for a lift, so its reps still count, and no added load for body weight.
  const weightKg = set.weightKg || (type === 'weight_reps' ? 0 : null);
  return pickMeasures(type, (column) => ({ ...set, weightKg })[column]);
}

export type ImportTarget = { id: string; type: ExerciseType };

type ConversionContext = {
  /** The exercise that stands for a name in the file. */
  exerciseFor: (name: string) => ImportTarget;
  /** For workouts without a name. */
  defaultName: string;
  newId: () => string;
};

/**
 * The workout as it is stored. Like after Finish, it holds only done sets with the values their
 * exercise needs; the others, and those it cannot hold, are left out.
 */
export function toFinishedWorkout(
  { name, note, startedAt, endedAt, exercises }: ImportedWorkout,
  { exerciseFor, defaultName, newId }: ConversionContext,
): FinishedWorkout {
  const logged = exercises.map((entry): LoggedExercise => {
    const { id, type } = exerciseFor(entry.name);
    return {
      id: newId(),
      exerciseId: id,
      supersetGroup: entry.supersetGroup,
      restSeconds: null,
      note: entry.note,
      sets: entry.sets
        .filter((set) => !conflicts(set, type))
        .map((set) =>
          newSet(newId(), {
            setType: set.setType,
            rpe: set.rpe,
            completedAt: endedAt,
            ...storedMeasures(set, type),
          }),
        )
        .filter((set) => hasRequiredValues(set, type)),
    };
  });
  return {
    name: name === '' ? defaultName : name,
    note,
    startedAt,
    endedAt,
    exercises: keepSets(logged, ({ sets }) => sets),
  };
}
