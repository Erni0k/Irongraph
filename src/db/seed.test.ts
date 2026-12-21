import { count, eq } from 'drizzle-orm';

import { parseLibrary, type LibraryExercise, type LibrarySource } from '@/lib/exerciseLibrary';

import bundled from '../../assets/data/exercises.json';
import { getMeta, META_KEYS } from './repositories/appMeta';
import { listTiles, removeTile } from './repositories/dashboardTiles';
import { createCustomExercise, listExercises, updateExercise } from './repositories/exercises';
import { exercises } from './schema';
import { isLibrarySeedNeeded, seedDatabase } from './seed';
import { createTestContext, type TestContext } from './testing/testDatabase';

const libraryExercise = (
  id: string,
  overrides: Partial<LibraryExercise> = {},
): LibraryExercise => ({
  id,
  name: id.replace(/_/g, ' '),
  category: 'strength',
  equipment: 'barbell',
  force: 'push',
  primaryMuscles: ['chest'],
  secondaryMuscles: ['triceps'],
  instructions: ['Lift it.'],
  ...overrides,
});

const source = (version: number, library: LibraryExercise[]): LibrarySource => ({
  version,
  load: () => Promise.resolve(library),
});

const seed = (ctx: TestContext, version: number, ids: string[]) =>
  seedDatabase(
    ctx,
    source(
      version,
      ids.map((id) => libraryExercise(id)),
    ),
  );

const exerciseCount = (ctx: TestContext) =>
  ctx.db.select({ value: count() }).from(exercises).get()?.value;

const byLibraryId = (ctx: TestContext, libraryId: string) =>
  ctx.db.select().from(exercises).where(eq(exercises.libraryId, libraryId)).get();

describe('seedDatabase', () => {
  let ctx: TestContext;

  beforeEach(() => {
    ctx = createTestContext();
  });

  afterEach(() => {
    ctx.close();
  });

  it('fills a fresh database with the bundled library and the default dashboard', async () => {
    // Jest cannot run the lazy import() of the app loader; the data file is the same.
    const library = parseLibrary(bundled);
    const result = await seedDatabase(ctx, source(1, library));

    expect(result.exercisesAdded).toBe(library.length);
    expect(exerciseCount(ctx)).toBeGreaterThan(800);
    expect(getMeta(ctx.db, META_KEYS.exerciseLibraryVersion)).toBe('1');
    expect(listTiles(ctx.db).map(({ type, size }) => [type, size])).toEqual([
      ['last_workout', 'small'],
      ['body_weight', 'small'],
      ['dot_calendar', 'wide'],
      ['volume_7d', 'wide'],
      ['workouts_week', 'small'],
    ]);
  });

  it('applies the type heuristic and keeps library fields', async () => {
    await seedDatabase(
      ctx,
      source(1, [
        libraryExercise('Pushups', { equipment: 'body_only' }),
        libraryExercise('Hamstring_Stretch', { category: 'stretching', equipment: 'body_only' }),
      ]),
    );
    expect(byLibraryId(ctx, 'Pushups')).toMatchObject({
      source: 'library',
      type: 'bodyweight_reps',
      primaryMuscles: ['chest'],
      secondaryMuscles: ['triceps'],
      instructions: ['Lift it.'],
      archived: false,
    });
    expect(byLibraryId(ctx, 'Hamstring_Stretch')?.type).toBe('duration');
  });

  it('duplicates nothing when it runs again', async () => {
    await seed(ctx, 1, ['Bench_Press', 'Squat']);
    const load = jest.fn(() => Promise.resolve([libraryExercise('Bench_Press')]));

    const again = await seedDatabase(ctx, { version: 1, load });

    expect(load).not.toHaveBeenCalled();
    expect(again).toEqual({ exercisesAdded: 0, dashboardCreated: false });
    expect(exerciseCount(ctx)).toBe(2);
    expect(listTiles(ctx.db)).toHaveLength(5);
  });

  it('adds only new exercises on a library update and keeps user changes', async () => {
    await seed(ctx, 1, ['Bench_Press', 'Squat']);
    const benchPress = byLibraryId(ctx, 'Bench_Press');
    updateExercise(ctx, benchPress?.id ?? '', { type: 'duration', note: 'Seat on 4' });
    createCustomExercise(ctx, {
      name: 'Landmine Press',
      type: 'weight_reps',
      primaryMuscles: ['shoulders'],
      secondaryMuscles: [],
      equipment: 'barbell',
    });

    const result = await seed(ctx, 2, ['Bench_Press', 'Squat', 'Deadlift']);

    expect(result.exercisesAdded).toBe(1);
    expect(byLibraryId(ctx, 'Bench_Press')).toMatchObject({ type: 'duration', note: 'Seat on 4' });
    expect(listExercises(ctx.db).map((exercise) => exercise.name)).toEqual([
      'Bench Press',
      'Deadlift',
      'Landmine Press',
      'Squat',
    ]);
    expect(getMeta(ctx.db, META_KEYS.exerciseLibraryVersion)).toBe('2');
  });

  it('does not bring back the dashboard after the user cleared it', async () => {
    await seed(ctx, 1, ['Squat']);
    for (const tile of listTiles(ctx.db)) {
      removeTile(ctx, tile.id);
    }
    await seed(ctx, 2, ['Squat']);
    expect(listTiles(ctx.db)).toEqual([]);
  });

  it('writes nothing when loading the library fails', async () => {
    await expect(
      seedDatabase(ctx, { version: 1, load: () => Promise.reject(new Error('broken file')) }),
    ).rejects.toThrow('broken file');
    expect(exerciseCount(ctx)).toBe(0);
    expect(listTiles(ctx.db)).toEqual([]);
    expect(isLibrarySeedNeeded(ctx.db, 1)).toBe(true);
  });
});
