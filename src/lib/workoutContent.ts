import type { WorkoutTimes } from './duration';
import type { SetType } from './exerciseCatalog';
import { normalizeSupersets, removeExerciseAt } from './exerciseOrder';
import type { SetMeasures } from './setFields';

/** At most one workout is active: the one in progress. */
export const WORKOUT_STATUSES = ['active', 'finished'] as const;

/** What is logged for a set (SPEC §6). */
export type SetValues = SetMeasures & {
  setType: SetType;
  rpe: number | null;
  /** When the set was ticked off, UTC ms; null while it is not done. */
  completedAt: number | null;
};

export type LoggedSet = SetValues & { id: string };

/** One exercise of a workout with its sets, in order. */
export type LoggedExercise = {
  id: string;
  exerciseId: string;
  supersetGroup: number | null;
  /** Rest taken from the plan; null falls back to the exercise and then settings. */
  restSeconds: number | null;
  /** Note for this workout only; the pinned note lives on the exercise. */
  note: string | null;
  sets: LoggedSet[];
};

/**
 * The exercises of a workout in memory. Every change below returns a new list in which
 * untouched exercises and sets keep their identity: that is how saving finds what changed.
 */
export type WorkoutContent = readonly LoggedExercise[];

/** Everything that can be edited about a finished workout. */
export type FinishedWorkout = WorkoutTimes & {
  name: string;
  note: string | null;
  exercises: WorkoutContent;
};

const EMPTY_MEASURES: SetMeasures = {
  weightKg: null,
  reps: null,
  durationS: null,
  distanceM: null,
};

const EMPTY_VALUES: SetValues = {
  ...EMPTY_MEASURES,
  setType: 'normal',
  rpe: null,
  completedAt: null,
};

export const newSet = (id: string, values: Partial<SetValues> = {}): LoggedSet => ({
  ...EMPTY_VALUES,
  ...values,
  id,
});

export const setMeasures = ({
  weightKg,
  reps,
  durationS,
  distanceM,
}: SetMeasures): SetMeasures => ({
  weightKg,
  reps,
  durationS,
  distanceM,
});

export const isDone = (set: Pick<SetValues, 'completedAt'>): boolean => set.completedAt !== null;

/** Appends exercises in the given order, each with one empty set. */
export function addExercises(
  content: WorkoutContent,
  exerciseIds: readonly string[],
  newId: () => string,
): LoggedExercise[] {
  return [
    ...content,
    ...exerciseIds.map((exerciseId) => ({
      id: newId(),
      exerciseId,
      supersetGroup: null,
      restSeconds: null,
      note: null,
      sets: [newSet(newId())],
    })),
  ];
}

export function updateEntry(
  content: WorkoutContent,
  id: string,
  update: (exercise: LoggedExercise) => LoggedExercise,
): LoggedExercise[] {
  return content.map((exercise) => (exercise.id === id ? update(exercise) : exercise));
}

export function removeExercise(content: WorkoutContent, id: string): LoggedExercise[] {
  return removeExerciseAt(
    content,
    content.findIndex((exercise) => exercise.id === id),
  );
}

/**
 * Swaps the exercise in its place, keeping superset, rest and the number and types of sets.
 * Values belong to the old exercise, so sets not done yet lose them. Done sets stay as logged,
 * unless the new exercise is measured differently: then they start over too.
 */
export function replaceExercise(
  exercise: LoggedExercise,
  exerciseId: string,
  sameType: boolean,
): LoggedExercise {
  return {
    ...exercise,
    exerciseId,
    sets: exercise.sets.map((set) =>
      sameType && isDone(set) ? set : newSet(set.id, { setType: set.setType }),
    ),
  };
}

/** Appends a normal set with the values of the last one; after a warm-up it starts empty. */
export function addSet(exercise: LoggedExercise, id: string): LoggedExercise {
  const last = exercise.sets.at(-1);
  const values = last === undefined || last.setType === 'warmup' ? {} : setMeasures(last);
  return { ...exercise, sets: [...exercise.sets, newSet(id, values)] };
}

/** A set with the exercise it belongs to and its place there; null when there is no such set. */
export function findSet(
  content: WorkoutContent,
  setId: string,
): { entry: LoggedExercise; index: number; set: LoggedSet } | null {
  for (const entry of content) {
    const index = entry.sets.findIndex(({ id }) => id === setId);
    if (index !== -1) {
      return { entry, index, set: entry.sets[index]! };
    }
  }
  return null;
}

/** Applies `update` to the sets of the exercise that has the set. */
function updateSetsAround(
  content: WorkoutContent,
  setId: string,
  update: (sets: LoggedSet[]) => LoggedSet[],
): LoggedExercise[] {
  return content.map((exercise) =>
    exercise.sets.some((set) => set.id === setId)
      ? { ...exercise, sets: update(exercise.sets) }
      : exercise,
  );
}

export function updateSet(
  content: WorkoutContent,
  setId: string,
  patch: Partial<SetValues>,
): LoggedExercise[] {
  return updateSetsAround(content, setId, (sets) =>
    sets.map((set) => (set.id === setId ? { ...set, ...patch } : set)),
  );
}

export function removeSet(content: WorkoutContent, setId: string): LoggedExercise[] {
  return updateSetsAround(content, setId, (sets) => sets.filter((set) => set.id !== setId));
}

/** The content with only the sets `setsOf` returns; exercises left without any go away. */
export function keepSets(
  content: WorkoutContent,
  setsOf: (exercise: LoggedExercise) => LoggedSet[],
): LoggedExercise[] {
  const kept = content.map((exercise) => {
    const sets = setsOf(exercise);
    const unchanged =
      sets.length === exercise.sets.length &&
      sets.every((set, index) => set === exercise.sets[index]);
    return unchanged ? exercise : { ...exercise, sets };
  });
  return normalizeSupersets(kept.filter((exercise) => exercise.sets.length > 0));
}
