import { readFileSync } from 'node:fs';
import path from 'node:path';

import { parseHevyExport } from '@/lib/hevyExport';
import type { ImportedWorkout, ImportTarget } from '@/lib/workoutImport';

import { importWorkouts, workoutsToImport } from './importWorkouts';
import { listWorkoutRecords } from './repositories/records';
import {
  getFinishedWorkout,
  listExerciseHistory,
  listFinishedWorkouts,
  startWorkout,
  updateWorkout,
} from './repositories/workouts';
import { makeExercise } from './testing/fixtures';
import { createTestContext, type TestContext } from './testing/testDatabase';

const FIXTURE = path.join(__dirname, '..', 'lib', '__fixtures__', 'hevy-export.csv');

function readFixture(): ImportedWorkout[] {
  const parsed = parseHevyExport(readFileSync(FIXTURE, 'utf8'));
  if (!parsed.ok) {
    throw new Error(parsed.problem);
  }
  return parsed.file.workouts;
}

let ctx: TestContext;
let targets: Map<string, ImportTarget>;

beforeEach(() => {
  ctx = createTestContext();
  targets = new Map<string, ImportTarget>([
    ['Bench Press (Barbell)', makeExercise(ctx, 'Bench')],
    ['Lateral Raise (Dumbbell)', makeExercise(ctx, 'Raise')],
    ['Triceps Rope Pushdown', makeExercise(ctx, 'Pushdown')],
    ['Pull Up (Assisted)', makeExercise(ctx, 'Pull-up', 'bodyweight_reps')],
    ['Push Up', makeExercise(ctx, 'Push-up', 'bodyweight_reps')],
    ['Plank', makeExercise(ctx, 'Plank', 'duration')],
    ['Treadmill', makeExercise(ctx, 'Treadmill', 'distance_duration')],
    ['Moon Lift (Machine)', makeExercise(ctx, 'Moon Lift')],
  ]);
});

afterEach(() => ctx.close());

const run = (workouts: readonly ImportedWorkout[], onProgress = async (_: number) => {}) =>
  importWorkouts(ctx, workouts, { targets, defaultName: 'Workout', onProgress });

const idOf = (name: string) => targets.get(name)!.id;

describe('importWorkouts', () => {
  it('adds finished workouts with everything the file has', async () => {
    const [push] = readFixture();
    expect(await run(readFixture())).toEqual({
      workouts: 2,
      sets: 11,
      skippedSets: 0,
      newExercises: 8,
      duplicates: 0,
    });

    const [latest] = listFinishedWorkouts(ctx.db);
    // The warm-up does not count: 81.25 × 9 + 11 × 12 + 7 × 15 + 23 × 12.
    expect(latest).toMatchObject({ name: push?.name, volumeKg: 1244.25, workingSets: 5 });
    const detail = getFinishedWorkout(ctx.db, latest!.id);
    expect(detail).toMatchObject({
      note: push?.note,
      startedAt: push?.startedAt,
      endedAt: push?.endedAt,
      planId: null,
    });
    expect(
      detail?.exercises.map(({ exerciseId, supersetGroup }) => [exerciseId, supersetGroup]),
    ).toEqual([
      [idOf('Bench Press (Barbell)'), null],
      [idOf('Lateral Raise (Dumbbell)'), 1],
      [idOf('Triceps Rope Pushdown'), 1],
    ]);
  });

  it('skips workouts that are in the history, even under a new name', async () => {
    const [push, mix] = readFixture();
    await run([mix!]);
    updateWorkout(ctx, listFinishedWorkouts(ctx.db)[0]!.id, { name: 'Renamed' });

    expect(workoutsToImport(ctx.db, readFixture())).toEqual([push]);
    expect(await run(readFixture())).toMatchObject({ workouts: 1, duplicates: 1 });
    expect(await run(readFixture())).toEqual({
      workouts: 0,
      sets: 0,
      skippedSets: 0,
      newExercises: 0,
      duplicates: 2,
    });
    expect(listFinishedWorkouts(ctx.db)).toHaveLength(2);
  });

  it('counts for records like any other workout', async () => {
    const [push] = readFixture();
    const bench = push!.exercises[0]!;
    const heavier: ImportedWorkout = {
      ...push!,
      startedAt: push!.startedAt + 1000,
      exercises: [
        { ...bench, sets: bench.sets.map((set) => ({ ...set, weightKg: set.weightKg! + 10 })) },
      ],
    };
    await run([heavier, push!]);

    expect(listExerciseHistory(ctx.db, idOf(bench.name))).toHaveLength(2);
    const detail = getFinishedWorkout(ctx.db, listFinishedWorkouts(ctx.db)[0]!.id)!;
    const [broken] = listWorkoutRecords(ctx.db, detail, 'epley');
    expect(broken?.records).toContainEqual({ kind: 'heaviest_weight', value: 91.25 });
  });

  it('counts the sets that the chosen exercise cannot hold', async () => {
    targets.set('Plank', targets.get('Moon Lift (Machine)')!);
    expect(await run(readFixture())).toMatchObject({ sets: 10, skippedSets: 1 });
  });

  it('leaves out a workout without a set that the chosen exercises can hold', async () => {
    const [, mix] = readFixture();
    const plank = mix!.exercises.filter(({ name }) => name === 'Plank');
    targets.set('Plank', targets.get('Moon Lift (Machine)')!);
    expect(await run([{ ...mix!, exercises: plank }])).toMatchObject({
      workouts: 0,
      skippedSets: 1,
    });
    expect(listFinishedWorkouts(ctx.db)).toEqual([]);
  });

  it('leaves a workout in progress alone', async () => {
    const active = startWorkout(ctx, { name: 'Now' });
    await run(readFixture());
    expect(listFinishedWorkouts(ctx.db).map(({ id }) => id)).not.toContain(active.id);
  });

  it('reports progress, and adds the rest after a failure', async () => {
    const [push] = readFixture();
    const many = Array.from({ length: 25 }, (_, index) => ({
      ...push!,
      startedAt: push!.startedAt + index,
    }));
    const progress: number[] = [];
    await expect(
      run(many, async (fraction) => {
        progress.push(fraction);
        if (fraction > 0.5) {
          throw new Error('Interrupted');
        }
      }),
    ).rejects.toThrow('Interrupted');
    expect(progress).toEqual([0, 0.4, 0.8]);

    expect(await run(many)).toMatchObject({ workouts: 5, duplicates: 20 });
    expect(listFinishedWorkouts(ctx.db)).toHaveLength(25);
  });

  it('writes nothing when an exercise is missing', async () => {
    targets.delete('Plank');
    await expect(run(readFixture())).rejects.toThrow('Plank');
    expect(listFinishedWorkouts(ctx.db)).toEqual([]);
  });
});
