import {
  CATEGORIES,
  EQUIPMENT,
  FORCES,
  MUSCLES,
  type Category,
  type Equipment,
  type Force,
  type Muscle,
} from './exerciseCatalog';
import { isOneOf, isRecord } from './guards';

/** One exercise of the bundled library, as written by scripts/build-exercise-data.ts. */
export type LibraryExercise = {
  /** Stable id from free-exercise-db, e.g. `Barbell_Squat`. */
  id: string;
  name: string;
  category: Category | null;
  equipment: Equipment | null;
  force: Force | null;
  primaryMuscles: Muscle[];
  secondaryMuscles: Muscle[];
  instructions: string[];
};

/** A library that can be seeded: its version and a loader for its exercises. */
export type LibrarySource = {
  /** Bumped whenever the bundled data changes; the seed runs again for a higher version. */
  version: number;
  load: () => Promise<LibraryExercise[]>;
};

function fail(message: string): never {
  throw new Error(`Invalid exercise library: ${message}`);
}

function optionalOneOf<T extends string>(
  values: readonly T[],
  value: unknown,
  where: string,
): T | null {
  if (value === null || value === undefined) {
    return null;
  }
  return isOneOf(values, value)
    ? value
    : fail(`unknown value ${JSON.stringify(value)} in ${where}`);
}

function muscleList(value: unknown, where: string): Muscle[] {
  if (!Array.isArray(value) || !value.every((muscle) => isOneOf(MUSCLES, muscle))) {
    fail(`bad muscle list in ${where}`);
  }
  return value;
}

function parseExercise(value: unknown, index: number): LibraryExercise {
  if (!isRecord(value) || typeof value.id !== 'string' || typeof value.name !== 'string') {
    fail(`exercise #${index} has no id or name`);
  }
  const where = `exercise ${value.id}`;
  const { instructions } = value;
  if (!Array.isArray(instructions) || !instructions.every((step) => typeof step === 'string')) {
    fail(`bad instructions in ${where}`);
  }
  return {
    id: value.id,
    name: value.name,
    category: optionalOneOf(CATEGORIES, value.category, where),
    equipment: optionalOneOf(EQUIPMENT, value.equipment, where),
    force: optionalOneOf(FORCES, value.force, where),
    primaryMuscles: muscleList(value.primaryMuscles, where),
    secondaryMuscles: muscleList(value.secondaryMuscles, where),
    instructions,
  };
}

/** Validates the bundled JSON, so a broken data file fails loudly instead of seeding garbage. */
export function parseLibrary(json: unknown): LibraryExercise[] {
  if (!isRecord(json) || !Array.isArray(json.exercises)) {
    fail('expected { exercises }');
  }
  return json.exercises.map(parseExercise);
}
