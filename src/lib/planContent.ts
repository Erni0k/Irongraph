import type { SetType } from './exerciseCatalog';
import type { SetTargets } from './setFields';

/**
 * Plan content as stored (SPEC §5): the one model plan repositories write and the editor,
 * duplication and "Save as plan" produce.
 */
export type PlannedSet = SetTargets & { setType: SetType };

export type PlannedExercise = {
  exerciseId: string;
  supersetGroup: number | null;
  restSeconds: number | null;
  note: string | null;
  sets: PlannedSet[];
};

// Every field of each shape, once: the pickers and the equality below all read these maps, and
// a field added to the types fails to compile until it is listed here.
const PLANNED_SET_FIELDS: Record<keyof PlannedSet, true> = {
  setType: true,
  targetReps: true,
  targetWeightKg: true,
  targetDurationS: true,
  targetDistanceM: true,
};

const PLANNED_EXERCISE_FIELDS: Record<Exclude<keyof PlannedExercise, 'sets'>, true> = {
  exerciseId: true,
  supersetGroup: true,
  restSeconds: true,
  note: true,
};

// Object.keys loses the key type; the maps above hold exactly these keys.
const keysOf = <K extends string>(map: Record<K, true>) => Object.keys(map) as K[];
const setKeys = keysOf(PLANNED_SET_FIELDS);
const exerciseKeys = keysOf(PLANNED_EXERCISE_FIELDS);

function pick<T, K extends keyof T>(source: T, keys: readonly K[]): Pick<T, K> {
  // Object.fromEntries is untyped; it gets one entry per key of `Pick<T, K>`.
  return Object.fromEntries(keys.map((key) => [key, source[key]])) as Pick<T, K>;
}

/** Only the planned-set fields of a row or draft, so ids and positions stay behind. */
export const plannedSet = (set: PlannedSet): PlannedSet => pick(set, setKeys);

/** Only the planned-exercise fields of a row or draft, sets included. */
export const plannedExercise = (exercise: PlannedExercise): PlannedExercise => ({
  ...pick(exercise, exerciseKeys),
  sets: exercise.sets.map(plannedSet),
});

/** A normal planned set with no targets. */
export const emptyPlannedSet = (): PlannedSet => ({
  setType: 'normal',
  targetReps: null,
  targetWeightKg: null,
  targetDurationS: null,
  targetDistanceM: null,
});

export const samePlannedSet = (a: PlannedSet, b: PlannedSet) =>
  setKeys.every((key) => a[key] === b[key]);

const sameExercise = (a: PlannedExercise, b: PlannedExercise) =>
  exerciseKeys.every((key) => a[key] === b[key]) &&
  a.sets.length === b.sets.length &&
  a.sets.every((set, index) => {
    const other = b.sets[index];
    return other !== undefined && samePlannedSet(set, other);
  });

/** Whether two lists hold the same plan content; extra fields such as editor keys do not count. */
export function samePlannedExercises(
  a: readonly PlannedExercise[],
  b: readonly PlannedExercise[],
): boolean {
  return (
    a.length === b.length &&
    a.every((exercise, index) => {
      const other = b[index];
      return other !== undefined && sameExercise(exercise, other);
    })
  );
}
