import { DEFAULT_SETTINGS } from '@/lib/settings';

import { dashboardTiles, settings } from '../schema';
import { makeExercise } from '../testing/fixtures';
import { createTestContext, TEST_START_TIME, type TestContext } from '../testing/testDatabase';
import { getMeta, META_KEYS, setMeta } from './appMeta';
import {
  addBodyWeight,
  deleteBodyWeight,
  getLatestBodyWeight,
  listBodyWeight,
  updateBodyWeight,
} from './bodyWeight';
import {
  addTile,
  listTiles,
  removeTile,
  reorderTiles,
  resizeTile,
  updateTileConfig,
} from './dashboardTiles';
import { getImportMappings, saveImportMapping } from './importMappings';
import { getSettings, setSetting } from './settings';

let ctx: TestContext;

beforeEach(() => {
  ctx = createTestContext();
});

afterEach(() => {
  ctx.close();
});

describe('settings', () => {
  it('starts with the defaults and stores changes', () => {
    expect(getSettings(ctx.db)).toEqual(DEFAULT_SETTINGS);
    setSetting(ctx, 'weightUnit', 'lbs');
    setSetting(ctx, 'accent', 'lime');
    setSetting(ctx, 'accent', 'orange');
    expect(getSettings(ctx.db)).toEqual({
      ...DEFAULT_SETTINGS,
      weightUnit: 'lbs',
      accent: 'orange',
    });
  });

  it('refuses invalid values', () => {
    expect(() => setSetting(ctx, 'defaultRestSeconds', -1)).toThrow(RangeError);
    expect(getSettings(ctx.db).defaultRestSeconds).toBe(DEFAULT_SETTINGS.defaultRestSeconds);
  });

  it('survives a corrupted row', () => {
    ctx.db.insert(settings).values({ key: 'accent', value: '{oops', updatedAt: 0 }).run();
    expect(getSettings(ctx.db).accent).toBe('off');
  });
});

describe('body weight', () => {
  it('keeps entries newest first and edits them', () => {
    const older = addBodyWeight(ctx, 81.4, TEST_START_TIME - 1000);
    const newer = addBodyWeight(ctx, 80.9);

    expect(getLatestBodyWeight(ctx.db)?.id).toBe(newer.id);
    expect(listBodyWeight(ctx.db).map((entry) => entry.weightKg)).toEqual([80.9, 81.4]);

    updateBodyWeight(ctx, older.id, { measuredAt: TEST_START_TIME + 1000 });
    expect(getLatestBodyWeight(ctx.db)?.id).toBe(older.id);

    deleteBodyWeight(ctx, older.id);
    deleteBodyWeight(ctx, newer.id);
    expect(getLatestBodyWeight(ctx.db)).toBeNull();
  });
});

describe('dashboard tiles', () => {
  it('adds tiles with their default size, configures, resizes and reorders them', () => {
    const exercise = makeExercise(ctx, 'Bench Press');
    const calendarId = addTile(ctx, 'dot_calendar');
    const metricId = addTile(ctx, 'exercise_metric', { exerciseId: exercise.id, metric: 'e1rm' });

    expect(listTiles(ctx.db).map(({ type, size, position }) => [type, size, position])).toEqual([
      ['dot_calendar', 'wide', 0],
      ['exercise_metric', 'small', 1],
    ]);

    updateTileConfig(ctx, metricId, 'exercise_metric', {
      exerciseId: exercise.id,
      metric: 'heaviest_weight',
    });
    resizeTile(ctx, metricId, 'wide');
    reorderTiles(ctx, [metricId, calendarId]);
    expect(listTiles(ctx.db).map(({ type, size, config }) => [type, size, config])).toEqual([
      ['exercise_metric', 'wide', { exerciseId: exercise.id, metric: 'heaviest_weight' }],
      ['dot_calendar', 'wide', null],
    ]);

    removeTile(ctx, calendarId);
    expect(listTiles(ctx.db)).toHaveLength(1);
  });

  it('drops a configured tile whose stored config is unreadable', () => {
    const id = addTile(ctx, 'workouts_week');
    ctx.db
      .insert(dashboardTiles)
      .values({
        id: 'broken',
        type: 'exercise_metric',
        size: 'small',
        position: 1,
        config: { metric: 'e1rm' },
        createdAt: 0,
        updatedAt: 0,
      })
      .run();
    expect(listTiles(ctx.db).map((tile) => tile.id)).toEqual([id]);
  });
});

describe('import mappings', () => {
  it('remembers and overrides matches per source', () => {
    const bench = makeExercise(ctx, 'Bench Press');
    const incline = makeExercise(ctx, 'Incline Bench Press');

    saveImportMapping(ctx, 'hevy', 'Bench Press (Barbell)', incline.id);
    saveImportMapping(ctx, 'hevy', 'Bench Press (Barbell)', bench.id);

    expect(getImportMappings(ctx.db, 'hevy')).toEqual(
      new Map([['Bench Press (Barbell)', bench.id]]),
    );
  });
});

describe('app meta', () => {
  it('upserts values', () => {
    expect(getMeta(ctx.db, META_KEYS.exerciseLibraryVersion)).toBeNull();
    setMeta(ctx.db, META_KEYS.exerciseLibraryVersion, '1');
    setMeta(ctx.db, META_KEYS.exerciseLibraryVersion, '2');
    expect(getMeta(ctx.db, META_KEYS.exerciseLibraryVersion)).toBe('2');
  });
});
