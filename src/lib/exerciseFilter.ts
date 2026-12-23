import type { Equipment, ExerciseSource, Muscle } from './exerciseCatalog';

/** What the exercise list is narrowed down to. Empty lists mean "any". */
export type ExerciseFilter = {
  query: string;
  /** Matches exercises with at least one of these as a primary muscle. */
  muscles: readonly Muscle[];
  equipment: readonly Equipment[];
  customOnly: boolean;
  /** Shows only archived exercises (so they can be restored) instead of hiding them. */
  archivedOnly: boolean;
};

export const EMPTY_FILTER: ExerciseFilter = {
  query: '',
  muscles: [],
  equipment: [],
  customOnly: false,
  archivedOnly: false,
};

/** The fields the filter reads, so it works on database rows and test data alike. */
export type FilterableExercise = {
  name: string;
  source: ExerciseSource;
  primaryMuscles: readonly Muscle[];
  equipment: Equipment | null;
  archived: boolean;
};

/**
 * Lower case, accents removed, every run of other characters turned into one space:
 * "Bench Press (Barbell)" → "bench press barbell", so punctuation never blocks a match.
 */
export function normalizeSearchText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** Whether a query, muscle or equipment narrows the list, beyond the custom and archived toggles. */
function narrowsBeyondToggles(filter: ExerciseFilter): boolean {
  return (
    normalizeSearchText(filter.query) !== '' ||
    filter.muscles.length > 0 ||
    filter.equipment.length > 0
  );
}

export function isFilterActive(filter: ExerciseFilter): boolean {
  return narrowsBeyondToggles(filter) || filter.customOnly || filter.archivedOnly;
}

/** Why a filtered list came out empty, which decides the empty state shown. */
export type EmptyResultReason = 'noArchived' | 'noCustom' | 'noMatch';

export function emptyResultReason(filter: ExerciseFilter): EmptyResultReason {
  if (narrowsBeyondToggles(filter)) {
    return 'noMatch';
  }
  if (filter.archivedOnly) {
    return 'noArchived';
  }
  if (filter.customOnly) {
    return 'noCustom';
  }
  return 'noMatch';
}

/** Match quality; lower sorts first. */
const Rank = {
  NameStartsWithQuery: 0,
  WordsStartWithTokens: 1,
  ContainsTokens: 2,
} as const;
type MatchRank = (typeof Rank)[keyof typeof Rank];

/** How well `name` matches the query, or null when some query word is missing from it. */
function rankName(name: string, phrase: string, tokens: readonly string[]): MatchRank | null {
  if (!tokens.every((token) => name.includes(token))) {
    return null;
  }
  if (name.startsWith(phrase)) {
    return Rank.NameStartsWithQuery;
  }
  const words = name.split(' ');
  if (tokens.every((token) => words.some((word) => word.startsWith(token)))) {
    return Rank.WordsStartWithTokens;
  }
  return Rank.ContainsTokens;
}

/**
 * The exercises that pass `filter`. Without a query the input order is kept; with one, every
 * query word must appear in the name, and names starting with the query come first, then
 * names whose words start with the query words, each group in input order.
 */
export function filterExercises<T extends FilterableExercise>(
  exercises: readonly T[],
  filter: ExerciseFilter,
): T[] {
  const phrase = normalizeSearchText(filter.query);
  const tokens = phrase === '' ? [] : phrase.split(' ');
  const muscles = new Set(filter.muscles);
  const equipment = new Set(filter.equipment);

  const passes = (exercise: T) =>
    exercise.archived === filter.archivedOnly &&
    (!filter.customOnly || exercise.source === 'custom') &&
    (muscles.size === 0 || exercise.primaryMuscles.some((muscle) => muscles.has(muscle))) &&
    (equipment.size === 0 || (exercise.equipment !== null && equipment.has(exercise.equipment)));

  const filtered = exercises.filter(passes);
  if (tokens.length === 0) {
    return filtered;
  }
  const matches: { exercise: T; rank: MatchRank }[] = [];
  for (const exercise of filtered) {
    const rank = rankName(normalizeSearchText(exercise.name), phrase, tokens);
    if (rank !== null) {
      matches.push({ exercise, rank });
    }
  }
  // Array.prototype.sort is stable, so each rank keeps the input order.
  return matches.sort((a, b) => a.rank - b.rank).map((match) => match.exercise);
}
