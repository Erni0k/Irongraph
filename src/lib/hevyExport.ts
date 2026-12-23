import { dayIn, monthIn, timeAt } from './calendar';
import { parseCsv } from './csv';
import type { SetType } from './exerciseCatalog';
import { normalizeExerciseName } from './exerciseDraft';
import { MAX_WORKOUT_NAME_LENGTH, truncateName } from './names';
import { normalizeNote } from './notes';
import { parseFieldInput, type ParsedInput } from './setFields';
import { parseTimeInput } from './timeOfDay';
import { kmToMeters, METERS_PER_MILE, weightToKg } from './units';
import type { ImportedExercise, ImportedSet, ImportedWorkout } from './workoutImport';

export type HevyFile = {
  /** In the order of the file: newest first. */
  workouts: ImportedWorkout[];
  /** Rows left out because they hold no set that can be stored, or a broken value. */
  skippedRows: number;
};

export type ParsedHevyExport =
  | { ok: true; file: HevyFile }
  /** Not a workout export of Hevy, or one without a single set to import. */
  | { ok: false; problem: 'unreadable' | 'empty' };

/** Without one of these, what is imported would be wrong and not just incomplete. */
const REQUIRED_COLUMNS = [
  'title',
  'start_time',
  'end_time',
  'exercise_title',
  'set_index',
  'set_type',
  'reps',
  'duration_seconds',
] as const;
type Column =
  (typeof REQUIRED_COLUMNS)[number] | 'description' | 'exercise_notes' | 'superset_id' | 'rpe';

type Convert = (value: number) => number;

/** The unit is part of the column's name and follows the settings in Hevy. */
const WEIGHT_COLUMNS: ReadonlyMap<string, Convert> = new Map([
  ['weight_kg', (kg) => kg],
  ['weight_lbs', (lbs) => weightToKg(lbs, 'lbs')],
]);
const DISTANCE_COLUMNS: ReadonlyMap<string, Convert> = new Map([
  ['distance_km', kmToMeters],
  ['distance_miles', (miles) => miles * METERS_PER_MILE],
]);

/** Any other type counts as a normal set. */
const SET_TYPES: ReadonlyMap<string, SetType> = new Map([
  ['warmup', 'warmup'],
  ['dropset', 'drop'],
  ['drop', 'drop'],
  ['failure', 'failure'],
]);

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

/** `5 Jan 2026, 18:05` in local time as UTC ms, or null when it is not such a time. */
function parseTime(text: string): number | null {
  const match = /^(\d{1,2}) ([a-z]{3})[a-z]* (\d{4}), (\d{1,2}:\d{2})$/i.exec(text.trim());
  if (match === null) {
    return null;
  }
  const [, dayOfMonth, monthName = '', year, time = ''] = match;
  const month = MONTHS.indexOf(monthName.toLowerCase());
  const day = month === -1 ? null : dayIn(monthIn(Number(year), month), Number(dayOfMonth));
  const minutes = parseTimeInput(time);
  return day === null || minutes === null ? null : timeAt(day, minutes);
}

/** Parses a number of at least 0. */
function parseAmount(text: string): ParsedInput {
  const trimmed = text.trim();
  if (trimmed === '') {
    return null;
  }
  return /^\d+(\.\d+)?$/.test(trimmed) ? Number(trimmed) : undefined;
}

/** Nothing done, like 0 reps, is no value. */
const nonZero = <T>(value: T): T | null => (value === 0 ? null : value);

/** The fields of one line, with the units of the file converted. */
type Fields = {
  text: (column: Column) => string;
  weightKg: ParsedInput;
  distanceM: ParsedInput;
};

/** Reads the column that has one of the units in `columns`; null when there is none. */
function unitReader(
  names: readonly string[],
  columns: ReadonlyMap<string, Convert>,
): ((line: readonly string[]) => ParsedInput) | null {
  for (const [index, name] of names.entries()) {
    const convert = columns.get(name);
    if (convert !== undefined) {
      return (line) => {
        const amount = parseAmount(line[index] ?? '');
        return typeof amount === 'number' ? convert(amount) : amount;
      };
    }
  }
  return null;
}

/** Reads lines by the names in the header; null when it is not one of a Hevy export. */
function fieldReader(header: readonly string[]): ((line: readonly string[]) => Fields) | null {
  const names = header.map((name) => name.trim().toLowerCase());
  const readWeight = unitReader(names, WEIGHT_COLUMNS);
  const readDistance = unitReader(names, DISTANCE_COLUMNS);
  if (
    readWeight === null ||
    readDistance === null ||
    !REQUIRED_COLUMNS.every((name) => names.includes(name))
  ) {
    return null;
  }
  const indexes = new Map(names.map((name, index) => [name, index]));
  return (line) => ({
    text: (column) => line[indexes.get(column) ?? -1] ?? '',
    weightKg: readWeight(line),
    distanceM: readDistance(line),
  });
}

/** Hevy writes the help of a machine or band as a positive weight. */
const isAssisted = (exerciseName: string) => /\bassisted\b/i.test(exerciseName);

/** The set of a line; null when a value is broken, or when there are neither reps nor a time. */
function parseSet({ text, weightKg, distanceM }: Fields, exerciseName: string): ImportedSet | null {
  const reps = nonZero(parseAmount(text('reps')));
  const seconds = parseAmount(text('duration_seconds'));
  if (
    weightKg === undefined ||
    distanceM === undefined ||
    reps === undefined ||
    seconds === undefined ||
    (reps !== null && !Number.isInteger(reps))
  ) {
    return null;
  }
  const durationS = seconds === null ? null : nonZero(Math.round(seconds));
  if (reps === null && durationS === null) {
    return null;
  }
  return {
    setType: SET_TYPES.get(text('set_type').trim().toLowerCase()) ?? 'normal',
    weightKg: weightKg !== null && isAssisted(exerciseName) ? 0 - weightKg : weightKg,
    reps,
    durationS,
    distanceM: nonZero(distanceM),
    // Not worth losing the set for.
    rpe: parseFieldInput('rpe', text('rpe'), { unit: 'kg', signedWeight: false }) ?? null,
  };
}

/** One line of the file: a set, and what every line repeats of its workout and exercise. */
type Row = {
  workout: Omit<ImportedWorkout, 'exercises'>;
  exercise: Omit<ImportedExercise, 'sets'>;
  setIndex: number;
  set: ImportedSet;
};

const parseId = (text: string): number | null => (/^\d+$/.test(text.trim()) ? Number(text) : null);

/** Null when the line has no set to import, or not enough to tell where it belongs. */
function parseRow(fields: Fields): Row | null {
  const { text } = fields;
  const name = normalizeExerciseName(text('exercise_title'));
  const startedAt = parseTime(text('start_time'));
  const setIndex = parseId(text('set_index'));
  const set = parseSet(fields, name);
  if (name === '' || startedAt === null || setIndex === null || set === null) {
    return null;
  }
  return {
    workout: {
      name: truncateName(text('title').trim(), MAX_WORKOUT_NAME_LENGTH),
      note: normalizeNote(text('description')),
      startedAt,
      endedAt: Math.max(startedAt, parseTime(text('end_time')) ?? startedAt),
    },
    exercise: {
      name,
      supersetGroup: parseId(text('superset_id')),
      note: normalizeNote(text('exercise_notes')),
    },
    setIndex,
    set,
  };
}

/** Puts the sets, in the order of the file, into their workouts and exercises. */
function groupRows(rows: readonly Row[]): ImportedWorkout[] {
  const workouts = new Map<string, { workout: ImportedWorkout; lastIndex: number }>();
  for (const { workout, exercise, setIndex, set } of rows) {
    const key = `${workout.startedAt} ${workout.name}`;
    const open = workouts.get(key) ?? { workout: { ...workout, exercises: [] }, lastIndex: -1 };
    workouts.set(key, open);
    const { exercises } = open.workout;
    const last = exercises.at(-1);
    // The index starts over when the same exercise comes up twice in a row.
    if (
      last?.name === exercise.name &&
      last.supersetGroup === exercise.supersetGroup &&
      setIndex > open.lastIndex
    ) {
      last.sets.push(set);
    } else {
      exercises.push({ ...exercise, sets: [set] });
    }
    open.lastIndex = setIndex;
  }
  return [...workouts.values()].map(({ workout }) => workout);
}

/** Reads the CSV file that Hevy exports workouts to (SPEC §13). */
export function parseHevyExport(text: string): ParsedHevyExport {
  const [header = [], ...lines] = parseCsv(text) ?? [];
  const readFields = fieldReader(header);
  if (readFields === null) {
    return { ok: false, problem: 'unreadable' };
  }
  const rows = lines.map((line) => parseRow(readFields(line))).filter((row) => row !== null);
  if (rows.length === 0) {
    return { ok: false, problem: 'empty' };
  }
  return {
    ok: true,
    file: { workouts: groupRows(rows), skippedRows: lines.length - rows.length },
  };
}
