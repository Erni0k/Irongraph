import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import {
  BACKUP_MIGRATIONS,
  parseBackup,
  serializeBackup,
  summarizeBackup,
  type Backup,
  type BackupMigration,
} from './backup';
import type { BackupData } from './backupTables';

const MADE_AT = Date.UTC(2026, 0, 5, 18, 0, 0);

const EMPTY: BackupData = {
  exercises: [],
  folders: [],
  plans: [],
  planExercises: [],
  planSets: [],
  workouts: [],
  workoutExercises: [],
  workoutSets: [],
  bodyWeightEntries: [],
  dashboardTiles: [],
  settings: [],
  importExerciseMappings: [],
};

const times = { createdAt: MADE_AT, updatedAt: MADE_AT };

const exercise: BackupData['exercises'][number] = {
  id: 'bench',
  source: 'custom',
  libraryId: null,
  name: 'Bench Press',
  type: 'weight_reps',
  primaryMuscles: ['chest'],
  secondaryMuscles: ['triceps'],
  equipment: 'barbell',
  category: null,
  instructions: [],
  note: 'seat on 4',
  restSeconds: null,
  archived: false,
  ...times,
};

const workout = (
  id: string,
  startedAt: number,
  status: 'active' | 'finished' = 'finished',
): BackupData['workouts'][number] => ({
  id,
  planId: null,
  name: 'Push',
  status,
  startedAt,
  endedAt: null,
  note: null,
  ...times,
});

/** One exercise, done in one workout with one set. */
const backup: Backup = {
  createdAt: MADE_AT,
  data: {
    ...EMPTY,
    exercises: [exercise],
    workouts: [workout('w1', MADE_AT)],
    workoutExercises: [
      {
        id: 'we1',
        workoutId: 'w1',
        exerciseId: 'bench',
        position: 0,
        supersetGroup: null,
        restSeconds: null,
        note: null,
      },
    ],
    workoutSets: [
      {
        id: 's1',
        workoutExerciseId: 'we1',
        position: 0,
        setType: 'normal',
        weightKg: 102.05828325,
        reps: 5,
        durationS: null,
        distanceM: null,
        rpe: 8.5,
        completedAt: MADE_AT,
      },
    ],
  },
};

const text = serializeBackup(backup);

/** The backup's file with some of its top-level values replaced. */
const fileWith = (patch: Record<string, unknown>) =>
  JSON.stringify({ ...JSON.parse(text), ...patch });

/** The backup's file with one table replaced. */
const withTable = (table: keyof BackupData, rows: unknown) =>
  fileWith({ data: { ...backup.data, [table]: rows } });

const UNREADABLE = { ok: false, problem: 'unreadable' };

describe('parseBackup', () => {
  it('reads back exactly what was written', () => {
    expect(parseBackup(text)).toEqual({ ok: true, backup });
    const empty = { createdAt: MADE_AT, data: EMPTY };
    expect(parseBackup(serializeBackup(empty))).toEqual({ ok: true, backup: empty });
  });

  it.each([
    ['an empty file', ''],
    ['a file that is not JSON', 'title,start_time\nPush,2026'],
    ['a file cut off in the middle', text.slice(0, text.length / 2)],
    ['a file without its last character', text.slice(0, -1)],
    ['JSON that is not an object', '[]'],
    ['JSON of another app', '{"schemaVersion":1,"data":{}}'],
    ['a missing version', fileWith({ schemaVersion: undefined })],
    ['a version that is not a whole number', fileWith({ schemaVersion: 0.5 })],
    ['version 0', fileWith({ schemaVersion: 0 })],
    ['a missing date', fileWith({ createdAt: null })],
    ['missing data', fileWith({ data: undefined })],
  ])('refuses %s', (_, broken) => {
    expect(parseBackup(broken)).toEqual(UNREADABLE);
  });

  it.each([
    ['a missing table', withTable('plans', undefined)],
    ['a table that is not a list', withTable('plans', {})],
    ['a row that is not an object', withTable('exercises', [null])],
    ['a row without a column', withTable('exercises', [{ ...exercise, name: undefined }])],
    ['a null where a value is needed', withTable('exercises', [{ ...exercise, name: null }])],
    ['a value of the wrong type', withTable('workouts', [workout('w1', NaN)])],
    ['an unknown choice', withTable('exercises', [{ ...exercise, type: 'yoga' }])],
    ['an unknown muscle', withTable('exercises', [{ ...exercise, primaryMuscles: ['tail'] }])],
  ])('refuses %s', (_, broken) => {
    expect(parseBackup(broken)).toEqual(UNREADABLE);
  });

  it.each([
    ['exercise', withTable('exercises', [])],
    ['workout', withTable('workouts', [])],
    ['workout exercise', withTable('workoutExercises', [])],
    ['plan', withTable('workouts', [{ ...workout('w1', MADE_AT), planId: 'gone' }])],
  ])('refuses rows that refer to a missing %s', (_, broken) => {
    expect(parseBackup(broken)).toEqual(UNREADABLE);
  });

  it('tells a backup from a newer version of the app apart', () => {
    // Its data may look like anything, so only the version counts.
    expect(parseBackup(fileWith({ schemaVersion: 99, data: 'zipped' }))).toEqual({
      ok: false,
      problem: 'newer',
    });
  });
});

describe('backups of every past version', () => {
  const folder = path.join(__dirname, '__fixtures__');
  const files = readdirSync(folder).filter((name) => name.startsWith('backup-v'));

  // Never edit these files: they stand for the backups on people's phones. When the format
  // changes, add a step to `BACKUP_MIGRATIONS` and a file of the new version.
  it('has a file for each version', () => {
    const versions = BACKUP_MIGRATIONS.length + 1;
    expect(files.sort()).toEqual(
      Array.from({ length: versions }, (_, index) => `backup-v${index + 1}.json`).sort(),
    );
  });

  it.each(files)('reads %s', (name) => {
    expect(parseBackup(readFileSync(path.join(folder, name), 'utf8')).ok).toBe(true);
  });
});

describe('migrating older backups', () => {
  // Version 1 called folders groups; version 2 had no notes on workouts yet.
  const renameGroups: BackupMigration = ({ groups, ...data }) => ({ ...data, folders: groups });
  const addNotes: BackupMigration = (data) => ({
    ...data,
    workouts: (data.workouts as object[]).map((row) => ({ ...row, note: null })),
  });
  const migrations = [renameGroups, addNotes];

  const { folders, ...rest } = backup.data;
  const withoutNotes = backup.data.workouts.map(({ note, ...row }) => row);

  it('runs every step from the version of the file on', () => {
    const first = { ...rest, groups: folders, workouts: withoutNotes };
    const second = { ...backup.data, workouts: withoutNotes };
    const expected = { ok: true, backup };
    expect(parseBackup(fileWith({ schemaVersion: 1, data: first }), migrations)).toEqual(expected);
    expect(parseBackup(fileWith({ schemaVersion: 2, data: second }), migrations)).toEqual(expected);
    expect(parseBackup(fileWith({ schemaVersion: 3 }), migrations)).toEqual(expected);
    expect(parseBackup(fileWith({ schemaVersion: 4 }), migrations)).toMatchObject({
      problem: 'newer',
    });
  });

  it('refuses an old file that a step cannot handle or that is still incomplete after it', () => {
    const noWorkouts = { ...rest, groups: folders, workouts: undefined };
    const noGroups = { ...rest, workouts: withoutNotes };
    expect(parseBackup(fileWith({ schemaVersion: 1, data: noWorkouts }), migrations)).toEqual(
      UNREADABLE,
    );
    expect(parseBackup(fileWith({ schemaVersion: 1, data: noGroups }), migrations)).toEqual(
      UNREADABLE,
    );
  });
});

describe('summarizeBackup', () => {
  it('counts finished workouts and finds the first and the last one', () => {
    const workouts = [
      workout('b', 2000),
      workout('c', 3000),
      workout('a', 1000),
      workout('live', 4000, 'active'),
    ];
    const plan = { id: 'p', folderId: null, name: 'Push', note: null, position: 0, ...times };
    expect(summarizeBackup({ ...EMPTY, workouts, plans: [plan] })).toEqual({
      workouts: 3,
      plans: 1,
      period: { start: 1000, end: 3000 },
    });
  });

  it('has no period without workouts', () => {
    expect(summarizeBackup(EMPTY)).toEqual({ workouts: 0, plans: 0, period: null });
  });
});
