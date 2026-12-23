import { TILE_TYPES } from './dashboardTiles';
import {
  CATEGORIES,
  EQUIPMENT,
  EXERCISE_SOURCES,
  EXERCISE_TYPES,
  MUSCLES,
  SET_TYPES,
} from './exerciseCatalog';
import {
  isBoolean,
  isNumber,
  isRecord,
  isText,
  listOf,
  nullable,
  oneOf,
  type Check,
} from './guards';
import { IMPORT_SOURCES } from './importSources';
import { TILE_SIZES } from './tileGrid';
import { WORKOUT_STATUSES } from './workoutContent';

type Columns = Readonly<Record<string, Check<unknown>>>;

const timestamps = { createdAt: isNumber, updatedAt: isNumber };

/** Whatever JSON holds; a missing column is the only thing it is not. */
const isJson: Check<unknown> = (value): value is unknown => value !== undefined;

/**
 * Every table of a backup with a check for each column, in the current format. It mirrors the
 * database schema: a schema change needs the same change here and a step in `BACKUP_MIGRATIONS`.
 *
 * Numbers are only checked to be numbers. A stricter rule could turn down a backup that the app
 * itself has written, which is worse than an odd value coming back the way it was.
 */
export const BACKUP_TABLES = {
  exercises: {
    id: isText,
    source: oneOf(EXERCISE_SOURCES),
    libraryId: nullable(isText),
    name: isText,
    type: oneOf(EXERCISE_TYPES),
    primaryMuscles: listOf(oneOf(MUSCLES)),
    secondaryMuscles: listOf(oneOf(MUSCLES)),
    equipment: nullable(oneOf(EQUIPMENT)),
    category: nullable(oneOf(CATEGORIES)),
    instructions: listOf(isText),
    note: nullable(isText),
    restSeconds: nullable(isNumber),
    archived: isBoolean,
    ...timestamps,
  },
  folders: { id: isText, name: isText, position: isNumber, ...timestamps },
  plans: {
    id: isText,
    folderId: nullable(isText),
    name: isText,
    note: nullable(isText),
    position: isNumber,
    ...timestamps,
  },
  planExercises: {
    id: isText,
    planId: isText,
    exerciseId: isText,
    position: isNumber,
    supersetGroup: nullable(isNumber),
    restSeconds: nullable(isNumber),
    note: nullable(isText),
  },
  planSets: {
    id: isText,
    planExerciseId: isText,
    position: isNumber,
    setType: oneOf(SET_TYPES),
    targetReps: nullable(isNumber),
    targetWeightKg: nullable(isNumber),
    targetDurationS: nullable(isNumber),
    targetDistanceM: nullable(isNumber),
  },
  workouts: {
    id: isText,
    planId: nullable(isText),
    name: isText,
    status: oneOf(WORKOUT_STATUSES),
    startedAt: isNumber,
    endedAt: nullable(isNumber),
    note: nullable(isText),
    ...timestamps,
  },
  workoutExercises: {
    id: isText,
    workoutId: isText,
    exerciseId: isText,
    position: isNumber,
    supersetGroup: nullable(isNumber),
    restSeconds: nullable(isNumber),
    note: nullable(isText),
  },
  workoutSets: {
    id: isText,
    workoutExerciseId: isText,
    position: isNumber,
    setType: oneOf(SET_TYPES),
    weightKg: nullable(isNumber),
    reps: nullable(isNumber),
    durationS: nullable(isNumber),
    distanceM: nullable(isNumber),
    rpe: nullable(isNumber),
    completedAt: nullable(isNumber),
  },
  bodyWeightEntries: { id: isText, weightKg: isNumber, measuredAt: isNumber, ...timestamps },
  dashboardTiles: {
    id: isText,
    type: oneOf(TILE_TYPES),
    size: oneOf(TILE_SIZES),
    position: isNumber,
    config: isJson,
    ...timestamps,
  },
  settings: { key: isText, value: isText, updatedAt: isNumber },
  importExerciseMappings: {
    source: oneOf(IMPORT_SOURCES),
    sourceName: isText,
    exerciseId: isText,
    ...timestamps,
  },
} as const satisfies Record<string, Columns>;

type Tables = typeof BACKUP_TABLES;
export type BackupTableName = keyof Tables;

type Row<C> = { -readonly [K in keyof C]: C[K] extends Check<infer T> ? T : never };

/** Everything the user has, as the rows of each table. */
export type BackupData = { [T in BackupTableName]: Row<Tables[T]>[] };

const TABLE_NAMES = Object.keys(BACKUP_TABLES) as BackupTableName[];

type Reference = {
  [T in BackupTableName]: {
    from: T;
    column: keyof Tables[T] & string;
    /** The table whose `id` the column holds, unless it is null. */
    to: BackupTableName;
  };
}[BackupTableName];

/** The foreign keys between the tables. */
export const BACKUP_REFERENCES: readonly Reference[] = [
  { from: 'plans', column: 'folderId', to: 'folders' },
  { from: 'planExercises', column: 'planId', to: 'plans' },
  { from: 'planExercises', column: 'exerciseId', to: 'exercises' },
  { from: 'planSets', column: 'planExerciseId', to: 'planExercises' },
  { from: 'workouts', column: 'planId', to: 'plans' },
  { from: 'workoutExercises', column: 'workoutId', to: 'workouts' },
  { from: 'workoutExercises', column: 'exerciseId', to: 'exercises' },
  { from: 'workoutSets', column: 'workoutExerciseId', to: 'workoutExercises' },
  { from: 'importExerciseMappings', column: 'exerciseId', to: 'exercises' },
];

function hasRows(columns: Columns, rows: unknown): boolean {
  const checks = Object.entries(columns);
  return (
    Array.isArray(rows) &&
    rows.every((row) => isRecord(row) && checks.every(([column, check]) => check(row[column])))
  );
}

/** The tables with all columns checked, their rows still loosely typed. */
type LooseData = Record<BackupTableName, readonly Record<string, unknown>[]>;

const hasTables = (data: unknown): data is LooseData =>
  isRecord(data) && TABLE_NAMES.every((name) => hasRows(BACKUP_TABLES[name], data[name]));

function isReferenceKept(data: LooseData, { from, column, to }: Reference): boolean {
  const ids = new Set(data[to].map(({ id }) => id));
  return data[from].every(({ [column]: id }) => id === null || ids.has(id));
}

/**
 * Whether `data` has every table with well-formed rows, and every row that another one refers
 * to. Repeated ids are left to the database, which refuses them and with them the whole restore.
 */
export const isBackupData = (data: unknown): data is BackupData =>
  hasTables(data) && BACKUP_REFERENCES.every((reference) => isReferenceKept(data, reference));
