/**
 * Builds the exercise library bundled with the app from free-exercise-db
 * (https://github.com/yuhonas/free-exercise-db, Unlicense):
 * - assets/data/exercises.json: the exercises, only the fields the app uses, no images,
 * - assets/data/exercises.version.json: the dataset version, the only place it is stored.
 *
 * Usage:
 *   npm run data:exercises                      # download the pinned revision
 *   npm run data:exercises -- --input <file>    # use a local copy of dist/exercises.json
 *
 * Runs on Node's built-in type stripping (Node 22.18+), so it imports the app's vocabulary
 * from src/lib instead of keeping a copy. Unknown categories, equipment, forces or muscles
 * stop the build, so upstream changes get noticed instead of slipping in.
 *
 * To update the library: change REVISION, bump DATASET_VERSION, run the script and commit the
 * result. On the next launch the app adds new exercises and leaves existing ones untouched.
 */
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { CATEGORIES, EQUIPMENT, FORCES, MUSCLES } from '../src/lib/exerciseCatalog.ts';

const REVISION = 'a304abf2afcf2d2e89db658431f2a1ae52b5ebf1';
const DATASET_VERSION = 1;
const SOURCE_URL = `https://raw.githubusercontent.com/yuhonas/free-exercise-db/${REVISION}/dist/exercises.json`;

const OUTPUT_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'data');
const OUTPUT = path.join(OUTPUT_DIR, 'exercises.json');
// Read on every launch to decide whether to seed, so it stays tiny.
const VERSION_OUTPUT = path.join(OUTPUT_DIR, 'exercises.version.json');

/** The upstream record, as far as this script reads it. */
type RawExercise = {
  id?: unknown;
  name?: unknown;
  category?: string | null;
  equipment?: string | null;
  force?: string | null;
  primaryMuscles?: string[];
  secondaryMuscles?: string[];
  instructions?: string[];
};

/** `"e-z curl bar"` → `"ez_curl_bar"`, `"lower back"` → `"lower_back"`. */
const slug = (value: string) => value.trim().toLowerCase().replace(/-/g, '').replace(/\s+/g, '_');

function vocabulary<T extends string>(
  value: string | null | undefined,
  allowed: readonly T[],
  field: string,
  id: string,
): T | null {
  if (value === null || value === undefined) {
    return null;
  }
  const result = slug(value);
  const match = allowed.find((candidate) => candidate === result);
  if (match === undefined) {
    throw new Error(`Unknown ${field} "${value}" in exercise ${id}`);
  }
  return match;
}

function muscles(values: string[] | undefined, field: string, id: string) {
  const list = (values ?? []).map((value) => vocabulary(value, MUSCLES, field, id));
  return [...new Set(list)];
}

function transform(raw: RawExercise) {
  const { id, name } = raw;
  if (typeof id !== 'string' || typeof name !== 'string' || name.trim() === '') {
    throw new Error(`Exercise without id or name: ${JSON.stringify(raw).slice(0, 120)}`);
  }
  const primaryMuscles = muscles(raw.primaryMuscles, 'primary muscle', id);
  return {
    id,
    name: name.trim(),
    category: vocabulary(raw.category, CATEGORIES, 'category', id),
    equipment: vocabulary(raw.equipment, EQUIPMENT, 'equipment', id),
    force: vocabulary(raw.force, FORCES, 'force', id),
    primaryMuscles,
    secondaryMuscles: muscles(raw.secondaryMuscles, 'secondary muscle', id).filter(
      (muscle) => !primaryMuscles.includes(muscle),
    ),
    instructions: (raw.instructions ?? []).map((step) => step.trim()).filter(Boolean),
  };
}

async function load(input: string | undefined): Promise<unknown> {
  if (input) {
    return JSON.parse(await readFile(input, 'utf8'));
  }
  const response = await fetch(SOURCE_URL);
  if (!response.ok) {
    throw new Error(`Download failed: ${response.status} ${response.statusText}`);
  }
  return response.json();
}

async function main() {
  const inputFlag = process.argv.indexOf('--input');
  const raw = await load(inputFlag === -1 ? undefined : process.argv[inputFlag + 1]);
  if (!Array.isArray(raw)) {
    throw new Error('Expected an array of exercises');
  }

  const exercises = raw
    .map((entry: RawExercise) => transform(entry))
    .sort((a, b) => a.id.localeCompare(b.id, 'en'));
  if (new Set(exercises.map((exercise) => exercise.id)).size !== exercises.length) {
    throw new Error('Duplicate exercise ids');
  }

  // One exercise per line keeps diffs of library updates readable.
  const header = [
    `  "source": "https://github.com/yuhonas/free-exercise-db",`,
    `  "revision": "${REVISION}",`,
  ].join('\n');
  const body = exercises.map((exercise) => `    ${JSON.stringify(exercise)}`).join(',\n');
  await writeFile(OUTPUT, `{\n${header}\n  "exercises": [\n${body}\n  ]\n}\n`, 'utf8');
  await writeFile(VERSION_OUTPUT, `${JSON.stringify({ version: DATASET_VERSION })}\n`, 'utf8');

  console.log(
    `Wrote ${exercises.length} exercises (dataset version ${DATASET_VERSION}) to ${OUTPUT}`,
  );
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
