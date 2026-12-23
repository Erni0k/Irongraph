import type { Equipment, ExerciseType } from './exerciseCatalog';
import { normalizeSearchText } from './exerciseFilter';

export type MatchableExercise = {
  id: string;
  /** Stable id in the bundled library; null for custom exercises. */
  libraryId: string | null;
  name: string;
  type: ExerciseType;
  equipment: Equipment | null;
};

/**
 * How sure it is which exercise a name from another app stands for (SPEC §13). `exercise` is the
 * match, or for `unsure` the closest one, to be confirmed.
 */
export type ExerciseMatch<E> =
  { certainty: 'sure' | 'unsure'; exercise: E } | { certainty: 'none' };

/** Words that name equipment, however apps write it. */
const EQUIPMENT_WORDS: ReadonlyMap<string, Equipment> = new Map([
  ['band', 'bands'],
  ['barbell', 'barbell'],
  ['bodyweight', 'body_only'],
  ['cable', 'cable'],
  ['db', 'dumbbell'],
  ['dumbbell', 'dumbbell'],
  ['ez', 'ez_curl_bar'],
  ['kettlebell', 'kettlebells'],
  ['machine', 'machine'],
]);

/** Words that do not tell exercises apart. */
const FILLER_WORDS = new Set(['a', 'leverage', 'on', 'the', 'version', 'with']);

/** Spellings that differ between names of the same thing, applied to normalized text. */
const SPELLINGS: readonly (readonly [RegExp, string])[] = [
  [/\b(pull|push|chin|sit|step)ups?\b/g, '$1 up'],
  [/\b(flyes?|flys|flies)\b/g, 'fly'],
  [/\bez bar\b/g, 'ez'],
  [/\bmedium grip\b/g, ''],
];

/** "Curls" → "curl", "crunches" → "crunch"; "press" stays. */
const singular = (word: string) => word.replace(/(?<=ch)es$|(?<=\w\w[^s])s$/, '');

/** The words of a name in one spelling, without fillers. */
const wordsOf = (name: string): string[] =>
  SPELLINGS.reduce(
    (text, [pattern, spelling]) => text.replace(pattern, spelling),
    normalizeSearchText(name),
  )
    .split(' ')
    .map(singular)
    .filter((word) => word !== '' && !FILLER_WORDS.has(word));

/** The equipment in a name such as "Shrug (Dumbbell)". */
export const equipmentInName = (name: string): Equipment | null =>
  wordsOf(name)
    .map((word) => EQUIPMENT_WORDS.get(word))
    .find((equipment) => equipment !== undefined) ?? null;

/** The words that say what is done, leaving out those that only repeat the equipment. */
const movementOf = (name: string, equipment: Equipment | null): ReadonlySet<string> =>
  new Set(wordsOf(name).filter((word) => EQUIPMENT_WORDS.get(word) !== equipment));

/** How many of all words the names share: 1 for the same words, 0 for none in common. */
function similarity(a: ReadonlySet<string>, b: ReadonlySet<string>): number {
  const shared = [...a].filter((word) => b.has(word)).length;
  return a.size + b.size === 0 ? 0 : (2 * shared) / (a.size + b.size);
}

/** Less similar names are more likely to mislead than to help. */
const MIN_SCORE = 0.5;
/** Other equipment makes it a different exercise, though often the closest one there is. */
const OTHER_EQUIPMENT_PENALTY = 0.2;

/** The only item; undefined when there are more, as then none of them is certain. */
const single = <T>(items: readonly T[]): T | undefined =>
  items.length === 1 ? items[0] : undefined;

/**
 * Prepares matching names from another app against `exercises`. `aliases` lists library ids by
 * the names the other app uses, for those that have little in common.
 */
export function createExerciseMatcher<E extends MatchableExercise>(
  exercises: readonly E[],
  aliases: Readonly<Record<string, string>>,
) {
  const candidates = exercises.map((exercise) => ({
    exercise,
    text: normalizeSearchText(exercise.name),
    movement: movementOf(exercise.name, exercise.equipment),
    namedEquipment: equipmentInName(exercise.name),
  }));

  /** Finds the exercise a name stands for among those of the given types. */
  return (name: string, types: readonly ExerciseType[]): ExerciseMatch<E> => {
    const fitting = candidates.filter(({ exercise }) => types.includes(exercise.type));
    // Empty for names in another script, which then say nothing.
    const text = normalizeSearchText(name);
    const alias = aliases[name];
    const known =
      single(fitting.filter((candidate) => text !== '' && candidate.text === text)) ??
      fitting.find(({ exercise }) => alias !== undefined && exercise.libraryId === alias);
    if (known !== undefined) {
      return { certainty: 'sure', exercise: known.exercise };
    }

    const equipment = equipmentInName(name);
    const movement = movementOf(name, equipment);
    const scored = fitting.map((candidate) => {
      // A name without equipment means none in particular, unlike one that names it.
      const sameEquipment =
        equipment === null
          ? candidate.namedEquipment === null
          : equipment === candidate.exercise.equipment;
      const score = similarity(movement, candidate.movement);
      return {
        exercise: candidate.exercise,
        score: sameEquipment ? score : score - OTHER_EQUIPMENT_PENALTY,
      };
    });
    const [best, next] = scored.sort((a, b) => b.score - a.score);
    if (best === undefined || best.score < MIN_SCORE) {
      return { certainty: 'none' };
    }
    // The same words for two exercises leave it open which one is meant.
    const isSure = best.score === 1 && next?.score !== 1;
    return { certainty: isSure ? 'sure' : 'unsure', exercise: best.exercise };
  };
}
