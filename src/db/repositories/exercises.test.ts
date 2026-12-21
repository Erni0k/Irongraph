import { exercises } from '../schema';
import { makeExercise } from '../testing/fixtures';
import { createTestContext, TEST_START_TIME, type TestContext } from '../testing/testDatabase';
import {
  createCustomExercise,
  deleteExercise,
  getExercise,
  isExerciseInUse,
  listExercises,
  setExerciseArchived,
  updateExercise,
} from './exercises';
import { createPlan } from './plans';
import { addWorkoutExercise, startWorkout } from './workouts';

let ctx: TestContext;

beforeEach(() => {
  ctx = createTestContext();
});

afterEach(() => {
  ctx.close();
});

const insertLibraryExercise = (name: string) =>
  ctx.db
    .insert(exercises)
    .values({
      id: ctx.newId(),
      source: 'library',
      libraryId: name,
      name,
      type: 'weight_reps',
      primaryMuscles: [],
      secondaryMuscles: [],
      instructions: [],
      createdAt: 0,
      updatedAt: 0,
    })
    .returning()
    .get();

describe('custom exercises', () => {
  it('creates a trimmed custom exercise with timestamps', () => {
    const exercise = createCustomExercise(ctx, {
      name: '  Landmine Press ',
      type: 'weight_reps',
      primaryMuscles: ['shoulders'],
      secondaryMuscles: ['triceps', 'chest'],
      equipment: 'barbell',
    });
    expect(getExercise(ctx.db, exercise.id)).toEqual({
      id: exercise.id,
      source: 'custom',
      libraryId: null,
      name: 'Landmine Press',
      type: 'weight_reps',
      primaryMuscles: ['shoulders'],
      secondaryMuscles: ['triceps', 'chest'],
      equipment: 'barbell',
      category: null,
      instructions: [],
      note: null,
      restSeconds: null,
      archived: false,
      createdAt: TEST_START_TIME,
      updatedAt: TEST_START_TIME,
    });
  });

  it('updates the fields the user can change', () => {
    const exercise = makeExercise(ctx, 'Dip');
    ctx.advance(1000);
    updateExercise(ctx, exercise.id, {
      type: 'bodyweight_reps',
      note: 'Use the wide bars',
      restSeconds: 120,
    });
    expect(getExercise(ctx.db, exercise.id)).toMatchObject({
      type: 'bodyweight_reps',
      note: 'Use the wide bars',
      restSeconds: 120,
      updatedAt: TEST_START_TIME + 1000,
    });
  });
});

describe('listExercises', () => {
  it('sorts by name regardless of case and hides archived ones', () => {
    makeExercise(ctx, 'squat');
    const archived = makeExercise(ctx, 'Arnold Press');
    makeExercise(ctx, 'Bench Press');
    setExerciseArchived(ctx, archived.id, true);

    expect(listExercises(ctx.db).map((exercise) => exercise.name)).toEqual([
      'Bench Press',
      'squat',
    ]);
    expect(
      listExercises(ctx.db, { includeArchived: true }).map((exercise) => exercise.name),
    ).toEqual(['Arnold Press', 'Bench Press', 'squat']);
  });
});

describe('deleteExercise', () => {
  it('deletes an unused custom exercise', () => {
    const exercise = makeExercise(ctx, 'Cable Fly');
    expect(deleteExercise(ctx, exercise.id)).toBe('deleted');
    expect(getExercise(ctx.db, exercise.id)).toBeNull();
  });

  it('archives a custom exercise that is part of a workout', () => {
    const exercise = makeExercise(ctx, 'Cable Fly');
    const workout = startWorkout(ctx, { name: 'Chest' });
    addWorkoutExercise(ctx, workout.id, exercise.id);

    expect(isExerciseInUse(ctx.db, exercise.id)).toBe(true);
    expect(deleteExercise(ctx, exercise.id)).toBe('archived');
    expect(getExercise(ctx.db, exercise.id)?.archived).toBe(true);
  });

  it('archives a custom exercise that is part of a plan', () => {
    const exercise = makeExercise(ctx, 'Cable Fly');
    createPlan(ctx, { name: 'Push', exercises: [{ exerciseId: exercise.id, sets: [] }] });
    expect(deleteExercise(ctx, exercise.id)).toBe('archived');
  });

  it('never deletes library exercises', () => {
    const exercise = insertLibraryExercise('Barbell Squat');
    expect(isExerciseInUse(ctx.db, exercise.id)).toBe(false);
    expect(deleteExercise(ctx, exercise.id)).toBe('archived');
  });

  it('reports a missing exercise', () => {
    expect(deleteExercise(ctx, 'nope')).toBe('missing');
  });
});
