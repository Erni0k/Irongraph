import { MAX_PLAN_NAME_LENGTH, nameError, type NameError } from './names';
import { normalizeNote } from './notes';
import {
  emptyPlannedSet,
  plannedExercise,
  plannedSet,
  samePlannedExercises,
  type PlannedExercise,
  type PlannedSet,
} from './planContent';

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
  return { ...draft, exercises: [...draft.exercises, ...added] };
}

/** The draft with its exercise list changed, e.g. by a function of `exerciseOrder`. */
export function updateExercises(
  draft: PlanDraft,
  update: (exercises: readonly DraftExercise[]) => DraftExercise[],
): PlanDraft {
  return { ...draft, exercises: update(draft.exercises) };
}

/** The draft with `update` applied to the exercise at `index`; supersets are untouched. */
export function updateExerciseAt(
  draft: PlanDraft,
  index: number,
  update: (exercise: DraftExercise) => DraftExercise,
): PlanDraft {
  return updateExercises(draft, (exercises) =>
    exercises.map((exercise, current) => (current === index ? update(exercise) : exercise)),
  );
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
  return {
    ok: true,
    value: {
      name,
      note: normalizeNote(draft.note),
      exercises: draft.exercises.map(plannedExercise),
    },
  };
}
