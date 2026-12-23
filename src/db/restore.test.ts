import { getTableColumns, getTableName, is } from 'drizzle-orm';
import { getTableConfig, SQLiteTable } from 'drizzle-orm/sqlite-core';

import { parseBackup, serializeBackup } from '@/lib/backup';
import { BACKUP_REFERENCES, BACKUP_TABLES, type BackupData } from '@/lib/backupTables';
import type { LibraryExercise, LibrarySource } from '@/lib/exerciseLibrary';

import { getMeta, META_KEYS } from './repositories/appMeta';
import { getBackupStatus, readBackupData, updateBackupStatus } from './repositories/backup';
import { addBodyWeight } from './repositories/bodyWeight';
import { addTile } from './repositories/dashboardTiles';
import { listExercises, setExerciseArchived, updateExercise } from './repositories/exercises';
import { createFolder } from './repositories/folders';
import { saveImportMapping } from './repositories/importMappings';
import { createPlan } from './repositories/plans';
import { getSettings, setSetting } from './repositories/settings';
import { getActiveWorkout, startWorkout } from './repositories/workouts';
import { restoreBackupData } from './restore';
import * as schema from './schema';
import { seedDatabase } from './seed';
import {
  logWorkout,
  makeExercise,
  makeLoggedExercise,
  makePlannedExercise,
} from './testing/fixtures';
import { createTestContext, type TestContext } from './testing/testDatabase';

const libraryOf = (version: number, ...ids: string[]): LibrarySource => ({
  version,
  load: () =>
    Promise.resolve(
      ids.map((id): LibraryExercise => ({
        id,
        name: id,
        category: 'strength',
        equipment: 'barbell',
        force: 'push',
        primaryMuscles: ['quadriceps'],
        secondaryMuscles: [],
        instructions: ['Lift it.'],
      })),
    ),
});

const LIBRARY = libraryOf(1, 'Squat', 'Deadlift');

/** At least one row in every table, with nulls, decimals and text that needs escaping. */
function fillEveryTable(ctx: TestContext) {
  const [deadlift, squat] = listExercises(ctx.db);
  updateExercise(ctx, squat!.id, { note: 'Rack on 7 – "low bar"\n🏋️', restSeconds: 180 });
  setExerciseArchived(ctx, deadlift!.id, true);
  const bench = makeExercise(ctx, 'Bench Press');
  const folder = createFolder(ctx, 'Summer');
  const plan = createPlan(ctx, {
    name: 'Push',
    folderId: folder.id,
    exercises: [
      makePlannedExercise(bench.id, {
        supersetGroup: 1,
        sets: [{ setType: 'warmup', targetReps: 10 }, { targetWeightKg: 102.05828325 }],
      }),
      makePlannedExercise(squat!.id, { supersetGroup: 1, note: 'slow' }),
    ],
  });
  logWorkout(ctx, 'Push', [
    makeLoggedExercise(ctx, bench.id, {
      sets: [{ weightKg: 100.5, reps: 5, rpe: 8.5, completedAt: ctx.now() }, {}],
    }),
  ]);
  startWorkout(ctx, { name: 'Push', planId: plan.id });
  addBodyWeight(ctx, 80.9);
  addTile(ctx, 'exercise_metric', { exerciseId: bench.id, metric: 'e1rm' });
  setSetting(ctx, 'weightUnit', 'lbs');
  setSetting(ctx, 'accent', 'lime');
  saveImportMapping(ctx, 'hevy', 'Bench Press (Barbell)', bench.id);
}

/** What comes out of a backup file made of the database now. */
function throughFile(ctx: TestContext): BackupData {
  const text = serializeBackup({ createdAt: ctx.now(), data: readBackupData(ctx.db) });
  const parsed = parseBackup(text);
  if (!parsed.ok) {
    throw new Error(parsed.problem);
  }
  return parsed.backup.data;
}

const contexts: TestContext[] = [];

async function createSeeded(source: LibrarySource = LIBRARY): Promise<TestContext> {
  const ctx = createTestContext();
  contexts.push(ctx);
  await seedDatabase(ctx, source);
  return ctx;
}

afterEach(() => {
  contexts.splice(0).forEach((ctx) => ctx.close());
});

describe('the backup format', () => {
  const tables = Object.entries(schema).flatMap(([name, value]) =>
    is(value, SQLiteTable) && value !== schema.appMeta ? [{ name, table: value }] : [],
  );

  // When these fail, the schema changed: change `BACKUP_TABLES` and `BACKUP_REFERENCES` too, and
  // add a step to `BACKUP_MIGRATIONS` that brings older files up to date.
  it('has every table and column of the schema', () => {
    const inSchema = tables.map(({ name, table }) => [name, Object.keys(getTableColumns(table))]);
    const inBackup = Object.entries(BACKUP_TABLES).map(([name, row]) => [name, Object.keys(row)]);
    const sorted = (entries: (string | string[])[][]) =>
      Object.fromEntries(entries.map(([name, columns]) => [name, [...columns!].sort()]));
    expect(sorted(inBackup)).toEqual(sorted(inSchema));
  });

  it('checks every foreign key of the schema', () => {
    const inSchema = tables.flatMap(({ table }) =>
      getTableConfig(table).foreignKeys.map((key) => {
        const { columns, foreignTable } = key.reference();
        return `${getTableName(table)}.${columns[0]!.name} -> ${getTableName(foreignTable)}`;
      }),
    );
    const byName = new Map<string, SQLiteTable>(tables.map(({ name, table }) => [name, table]));
    const inBackup = BACKUP_REFERENCES.map(({ from, column, to }) => {
      const table = byName.get(from)!;
      const { name } = getTableColumns(table)[column]!;
      return `${getTableName(table)}.${name} -> ${getTableName(byName.get(to)!)}`;
    });
    expect(inBackup.sort()).toEqual(inSchema.sort());
  });
});

describe('restoreBackupData', () => {
  it('brings everything back one to one, on another phone as well', async () => {
    const original = await createSeeded();
    fillEveryTable(original);
    const before = readBackupData(original.db);
    for (const rows of Object.values(before)) {
      expect(rows).not.toHaveLength(0);
    }

    // The other phone has its own data, and library exercises under other ids.
    const other = await createSeeded(libraryOf(1, 'Deadlift', 'Squat'));
    fillEveryTable(other);
    addBodyWeight(other, 60);
    await restoreBackupData(other, LIBRARY, throughFile(original));

    expect(readBackupData(other.db)).toEqual(before);
    expect(getActiveWorkout(other.db)).toEqual(getActiveWorkout(original.db));
  });

  it('goes back to an earlier state on the same phone', async () => {
    const ctx = await createSeeded();
    const early = throughFile(ctx);
    fillEveryTable(ctx);
    await restoreBackupData(ctx, LIBRARY, early);
    expect(readBackupData(ctx.db)).toEqual(early);
    expect(getSettings(ctx.db).weightUnit).toBe('kg');
  });

  it('adds library exercises that came after the backup', async () => {
    const ctx = await createSeeded();
    const backup = throughFile(ctx);
    await restoreBackupData(ctx, libraryOf(2, 'Squat', 'Deadlift', 'Row'), backup);
    expect(listExercises(ctx.db).map(({ name }) => name)).toEqual(['Deadlift', 'Row', 'Squat']);
    expect(getMeta(ctx.db, META_KEYS.exerciseLibraryVersion)).toBe('2');
  });

  it('keeps what belongs to the phone', async () => {
    const ctx = await createSeeded();
    const backup = throughFile(ctx);
    updateBackupStatus(ctx.db, { folderUri: 'content://folder', lastBackupAt: 5 });
    await restoreBackupData(ctx, LIBRARY, backup);
    expect(getBackupStatus(ctx.db)).toEqual({
      folderUri: 'content://folder',
      lastBackupAt: 5,
      failed: false,
    });
  });

  it('changes nothing when the database refuses a row', async () => {
    const ctx = await createSeeded();
    fillEveryTable(ctx);
    const before = readBackupData(ctx.db);
    const broken = throughFile(ctx);
    // The last table to be written, so everything else is replaced by then.
    broken.importExerciseMappings.push(...broken.importExerciseMappings);

    await expect(restoreBackupData(ctx, LIBRARY, broken)).rejects.toThrow();
    expect(readBackupData(ctx.db)).toEqual(before);
  });
});
