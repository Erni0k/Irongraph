import { MAX_PLAN_NAME_LENGTH, nameError, type NameError } from './names';
import {
  emptyPlannedSet,
  plannedExercise,
  plannedSet,
  samePlannedExercises,
  type PlannedExercise,
  type PlannedSet,
} from './planContent';
import { moveItem } from './reorder';

export const MAX_PLAN_NOTE_LENGTH = 1000;
/** A set in the editor; `key` keeps list rows stable while sets move or go away. */
export type DraftSet = PlannedSet & { key: string };

export type DraftExercise = Omit<PlannedExercise, 'sets'> & { key: string; sets: DraftSet[] };

/** A plan as the editor changes it, in memory until it is saved. */
export type PlanDraft = {
  name: string;
  note: string;
  exercises: DraftExercise[];
};

/** Hands out keys that are unique within one editor session. */
export type KeySource = () => string;

export function createKeySource(): KeySource {
  let counter = 0;
  return () => `k${(counter += 1)}`;
}

export const EMPTY_PLAN_DRAFT: PlanDraft = { name: '', note: '', exercises: [] };

/** Stored plan content with editor keys, ready to edit. Extra row columns are left behind. */
export function toPlanDraft(
  plan: { name: string; note: string | null; exercises: readonly PlannedExercise[] },
  newKey: KeySource,
): PlanDraft {
  return {
    name: plan.name,
    note: plan.note ?? '',
    exercises: plan.exercises.map((entry) => {
      const { sets, ...exercise } = plannedExercise(entry);
      return { ...exercise, key: newKey(), sets: sets.map((set) => ({ ...set, key: newKey() })) };
    }),
  };
}

/** Whether two drafts would save the same plan; editor keys do not count. */
export function samePlanDraft(a: PlanDraft, b: PlanDraft): boolean {
  return a.name === b.name && a.note === b.note && samePlannedExercises(a.exercises, b.exercises);
}

/**
 * Supersets are runs of neighbouring exercises sharing a group number. After any change, a run
 * of one is no superset any more, and runs are renumbered 1, 2, ... from the top, so a split
 * run never shares its number with the other half.
 */
export function normalizeSupersets<E extends { supersetGroup: number | null }>(
  exercises: readonly E[],
): E[] {
  const result = exercises.map((exercise) => ({ ...exercise }));
  let next = 1;
  let start = 0;
  while (start < result.length) {
    const group = result[start]!.supersetGroup;
    let end = start + 1;
    while (group !== null && end < result.length && result[end]!.supersetGroup === group) {
      end += 1;
    }
    const value = group !== null && end - start > 1 ? next++ : null;
    for (let index = start; index < end; index += 1) {
      result[index]!.supersetGroup = value;
    }
    start = end;
  }
  return result;
}

const withExercises = (draft: PlanDraft, exercises: DraftExercise[]): PlanDraft => ({
  ...draft,
  exercises: normalizeSupersets(exercises),
});

const newSet = (newKey: KeySource, from?: PlannedSet): DraftSet => ({
  ...(from ?? emptyPlannedSet()),
  key: newKey(),
});

/** Appends exercises in the given order, each with one empty set. */
export function addExercises(
  draft: PlanDraft,
  exerciseIds: readonly string[],
  newKey: KeySource,
): PlanDraft {
  const added = exerciseIds.map((exerciseId): DraftExercise => ({
    key: newKey(),
    exerciseId,
    supersetGroup: null,
    restSeconds: null,
    note: null,
    sets: [newSet(newKey)],
  }));
  return withExercises(draft, [...draft.exercises, ...added]);
}

export function removeExercise(draft: PlanDraft, index: number): PlanDraft {
  return withExercises(
    draft,
    draft.exercises.filter((_, current) => current !== index),
  );
}

export function moveExercise(draft: PlanDraft, from: number, to: number): PlanDraft {
  return withExercises(draft, moveItem(draft.exercises, from, to));
}

/** Joins the exercise at `index` and the one below it into one superset, merging their groups. */
export function linkWithNext(draft: PlanDraft, index: number): PlanDraft {
  const upper = draft.exercises[index];
  const lower = draft.exercises[index + 1];
  if (upper === undefined || lower === undefined) {
    return draft;
  }
  const used = draft.exercises.map((exercise) => exercise.supersetGroup ?? 0);
  const group = upper.supersetGroup ?? Math.max(0, ...used) + 1;
  const lowerGroup = lower.supersetGroup;
  return withExercises(
    draft,
    draft.exercises.map((exercise, current) => {
      const joins =
        current === index ||
        current === index + 1 ||
        (lowerGroup !== null && current > index && exercise.supersetGroup === lowerGroup);
      return joins ? { ...exercise, supersetGroup: group } : exercise;
    }),
  );
}

/** Takes the exercise out of its superset; the rest of the group stays together if it can. */
export function unlinkFromSuperset(draft: PlanDraft, index: number): PlanDraft {
  return withExercises(
    draft,
    draft.exercises.map((exercise, current) =>
      current === index ? { ...exercise, supersetGroup: null } : exercise,
    ),
  );
}

/** Whether the exercise and the one below it are in the same superset. */
export function linkedWithNext(exercises: readonly DraftExercise[], index: number): boolean {
  const group = exercises[index]?.supersetGroup ?? null;
  return group !== null && exercises[index + 1]?.supersetGroup === group;
}

/** The draft with `update` applied to the exercise at `index`; supersets are untouched. */
export function updateExerciseAt(
  draft: PlanDraft,
  index: number,
  update: (exercise: DraftExercise) => DraftExercise,
): PlanDraft {
  return {
    ...draft,
    exercises: draft.exercises.map((exercise, current) =>
      current === index ? update(exercise) : exercise,
    ),
  };
}

// Changes to one exercise of the draft; apply them with `updateExerciseAt`.

export function withRest(exercise: DraftExercise, restSeconds: number | null): DraftExercise {
  return { ...exercise, restSeconds };
}

/** Appends a set that repeats the last one, so a plan of 3×5 takes two taps. */
export function addSet(exercise: DraftExercise, newKey: KeySource): DraftExercise {
  const last = exercise.sets.at(-1);
  const template = last === undefined ? undefined : plannedSet(last);
  return { ...exercise, sets: [...exercise.sets, newSet(newKey, template)] };
}

export function removeSet(exercise: DraftExercise, setIndex: number): DraftExercise {
  return { ...exercise, sets: exercise.sets.filter((_, current) => current !== setIndex) };
}

export function updateSet(
  exercise: DraftExercise,
  setIndex: number,
  patch: Partial<PlannedSet>,
): DraftExercise {
  return {
    ...exercise,
    sets: exercise.sets.map((set, current) => (current === setIndex ? { ...set, ...patch } : set)),
  };
}

/** A checked plan: trimmed name, note or null, content without editor keys. */
export type ValidPlan = {
  name: string;
  note: string | null;
  exercises: PlannedExercise[];
};

export type PlanDraftResult = { ok: true; value: ValidPlan } | { ok: false; error: NameError };

export function validatePlanDraft(draft: PlanDraft): PlanDraftResult {
  const name = draft.name.trim();
  const error = nameError(name, MAX_PLAN_NAME_LENGTH);
  if (error !== null) {
    return { ok: false, error };
  }
  const note = draft.note.trim();
  return {
    ok: true,
    value: {
      name,
      note: note === '' ? null : note,
      exercises: draft.exercises.map(plannedExercise),
    },
  };
}
