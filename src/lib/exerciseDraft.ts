import { MUSCLES, type Equipment, type ExerciseType, type Muscle } from './exerciseCatalog';

export const MAX_EXERCISE_NAME_LENGTH = 80;
export const MAX_EXERCISE_NOTE_LENGTH = 500;

/** A custom exercise as the form edits it. */
export type ExerciseDraft = {
  name: string;
  type: ExerciseType;
  primaryMuscles: readonly Muscle[];
  secondaryMuscles: readonly Muscle[];
  equipment: Equipment | null;
};

/** The editable fields of a stored exercise row, without its id, note or other columns. */
export function toExerciseDraft(exercise: ExerciseDraft): ExerciseDraft {
  const { name, type, primaryMuscles, secondaryMuscles, equipment } = exercise;
  return { name, type, primaryMuscles, secondaryMuscles, equipment };
}

/** The draft with new primary muscles; a muscle is never also secondary, so those drop out. */
export function withPrimaryMuscles(
  draft: ExerciseDraft,
  muscles: readonly Muscle[],
): ExerciseDraft {
  const primary = new Set(muscles);
  return {
    ...draft,
    primaryMuscles: muscles,
    secondaryMuscles: draft.secondaryMuscles.filter((muscle) => !primary.has(muscle)),
  };
}

export function sameExerciseDraft(a: ExerciseDraft, b: ExerciseDraft): boolean {
  return (
    a.name === b.name &&
    a.type === b.type &&
    a.equipment === b.equipment &&
    a.primaryMuscles.join() === b.primaryMuscles.join() &&
    a.secondaryMuscles.join() === b.secondaryMuscles.join()
  );
}

export type ExerciseDraftError = 'nameRequired' | 'nameTooLong';

/** A checked draft, ready to store as a custom exercise. */
export type ValidExerciseDraft = Omit<ExerciseDraft, 'primaryMuscles' | 'secondaryMuscles'> & {
  primaryMuscles: Muscle[];
  secondaryMuscles: Muscle[];
};

/** The one rule for stored exercise names: trimmed, with inner whitespace collapsed. */
export function normalizeExerciseName(name: string): string {
  return name.trim().replace(/\s+/g, ' ');
}

export type ExerciseDraftResult =
  { ok: true; value: ValidExerciseDraft } | { ok: false; error: ExerciseDraftError };

/** The muscles in catalog order, each once. */
export function sortMuscles(muscles: Iterable<Muscle>): Muscle[] {
  const chosen = new Set(muscles);
  return MUSCLES.filter((muscle) => chosen.has(muscle));
}

/**
 * Checks a draft and returns it ready to save: the name normalized, muscles in catalog order without repeats, and no muscle both primary and
 * secondary (primary wins).
 */
export function validateExerciseDraft(draft: ExerciseDraft): ExerciseDraftResult {
  const name = normalizeExerciseName(draft.name);
  if (name === '') {
    return { ok: false, error: 'nameRequired' };
  }
  if (name.length > MAX_EXERCISE_NAME_LENGTH) {
    return { ok: false, error: 'nameTooLong' };
  }
  const primary = new Set(draft.primaryMuscles);
  return {
    ok: true,
    value: {
      name,
      type: draft.type,
      primaryMuscles: sortMuscles(primary),
      secondaryMuscles: sortMuscles(draft.secondaryMuscles).filter((m) => !primary.has(m)),
      equipment: draft.equipment,
    },
  };
}

/** A pinned note as stored: trimmed, and null when nothing is left. */
export function normalizeExerciseNote(text: string): string | null {
  const note = text.trim();
  return note === '' ? null : note;
}
