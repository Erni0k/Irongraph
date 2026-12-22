import type { PlannedExercise } from '@/lib/planContent';

import { makeExercise, makePlannedExercise } from '../testing/fixtures';
import { createTestContext, type TestContext } from '../testing/testDatabase';
import {
  createFolder,
  deleteFolder,
  getFolder,
  listFolders,
  renameFolder,
  reorderFolders,
} from './folders';
import {
  createPlan,
  deletePlan,
  duplicatePlan,
  getPlanDetail,
  listPlans,
  movePlan,
  reorderPlans,
  replacePlanContent,
  savePlanEdits,
  updatePlan,
} from './plans';
import { finishWorkout, getWorkoutDetail, startWorkout } from './workouts';

let ctx: TestContext;

beforeEach(() => {
  ctx = createTestContext();
});

afterEach(() => {
  ctx.close();
});

const names = (rows: { name: string }[]) => rows.map((row) => row.name);

function legDay(): PlannedExercise[] {
  const squat = makeExercise(ctx, 'Squat');
  const curl = makeExercise(ctx, 'Leg Curl');
  const extension = makeExercise(ctx, 'Leg Extension');
  return [
    makePlannedExercise(squat.id, {
      restSeconds: 180,
      note: 'Belt on working sets',
      sets: [
        { setType: 'warmup', targetReps: 10, targetWeightKg: 60 },
        { targetReps: 5, targetWeightKg: 120 },
        { targetReps: 5, targetWeightKg: 120 },
      ],
    }),
    makePlannedExercise(curl.id, { supersetGroup: 1, sets: [{ targetReps: 12 }] }),
    makePlannedExercise(extension.id, { supersetGroup: 1, sets: [{ targetReps: 12 }] }),
  ];
}

describe('plans', () => {
  it('stores and reads a plan with ordered exercises, supersets and sets', () => {
    const plan = createPlan(ctx, { name: ' Legs ', note: 'Heavy day', exercises: legDay() });
    const detail = getPlanDetail(ctx.db, plan.id);

    expect(detail).toMatchObject({ name: 'Legs', note: 'Heavy day', folderId: null, position: 0 });
    expect(detail?.exercises.map((entry) => [entry.exercise.name, entry.supersetGroup])).toEqual([
      ['Squat', null],
      ['Leg Curl', 1],
      ['Leg Extension', 1],
    ]);
    const [squat] = detail?.exercises ?? [];
    expect(squat).toMatchObject({ restSeconds: 180, note: 'Belt on working sets' });
    expect(
      squat?.sets.map((set) => [set.position, set.setType, set.targetReps, set.targetWeightKg]),
    ).toEqual([
      [0, 'warmup', 10, 60],
      [1, 'normal', 5, 120],
      [2, 'normal', 5, 120],
    ]);
  });

  it('lists plans with their exercise count', () => {
    createPlan(ctx, { name: 'Legs', exercises: legDay() });
    createPlan(ctx, { name: 'Empty' });
    expect(listPlans(ctx.db).map(({ name, exerciseCount }) => [name, exerciseCount])).toEqual([
      ['Legs', 3],
      ['Empty', 0],
    ]);
  });

  it('tells when a plan was last done, from finished workouts only', () => {
    const plan = createPlan(ctx, { name: 'Legs', exercises: legDay() });
    const lastPerformed = () =>
      listPlans(ctx.db).find((row) => row.id === plan.id)?.lastPerformedAt;
    expect(lastPerformed()).toBeNull();

    const first = startWorkout(ctx, { name: 'Legs', planId: plan.id });
    finishWorkout(ctx, first.id);
    ctx.advance(60_000);
    const second = startWorkout(ctx, { name: 'Legs', planId: plan.id });
    expect(lastPerformed()).toBe(first.startedAt);

    finishWorkout(ctx, second.id);
    expect(lastPerformed()).toBe(second.startedAt);
    expect(getPlanDetail(ctx.db, plan.id)?.lastPerformedAt).toBe(second.startedAt);
    expect(listPlans(ctx.db).find((row) => row.id === plan.id)?.exerciseCount).toBe(3);
  });

  it('saves name, note and content of an edit together', () => {
    const plan = createPlan(ctx, { name: 'Legs', exercises: legDay() });
    const press = makeExercise(ctx, 'Leg Press');
    savePlanEdits(ctx, plan.id, {
      name: 'Lower',
      note: null,
      exercises: [makePlannedExercise(press.id)],
    });
    expect(getPlanDetail(ctx.db, plan.id)).toMatchObject({ name: 'Lower', note: null });
    expect(getPlanDetail(ctx.db, plan.id)?.exercises.map((entry) => entry.exerciseId)).toEqual([
      press.id,
    ]);

    expect(() =>
      savePlanEdits(ctx, plan.id, {
        name: 'Broken',
        note: null,
        exercises: [makePlannedExercise('missing-exercise')],
      }),
    ).toThrow();
    expect(getPlanDetail(ctx.db, plan.id)?.name).toBe('Lower');
  });

  it('replaces the content in one go', () => {
    const plan = createPlan(ctx, { name: 'Legs', exercises: legDay() });
    const press = makeExercise(ctx, 'Leg Press');
    ctx.advance(1000);
    replacePlanContent(ctx, plan.id, [
      makePlannedExercise(press.id, { sets: [{ targetReps: 15 }] }),
    ]);

    const detail = getPlanDetail(ctx.db, plan.id);
    expect(detail?.exercises.map((entry) => entry.exercise.name)).toEqual(['Leg Press']);
    expect(detail?.exercises[0]?.sets).toHaveLength(1);
    expect(detail?.updatedAt).toBe(plan.updatedAt + 1000);
  });

  it('rolls back a failed content replacement', () => {
    const plan = createPlan(ctx, { name: 'Legs', exercises: legDay() });
    expect(() =>
      replacePlanContent(ctx, plan.id, [makePlannedExercise('missing-exercise')]),
    ).toThrow();
    expect(getPlanDetail(ctx.db, plan.id)?.exercises).toHaveLength(3);
  });

  it('duplicates a plan with all content', () => {
    const plan = createPlan(ctx, { name: 'Legs', exercises: legDay() });
    const copy = duplicatePlan(ctx, plan.id, 'Legs (copy)');

    const original = getPlanDetail(ctx.db, plan.id);
    const duplicate = getPlanDetail(ctx.db, copy?.id ?? '');
    expect(duplicate?.position).toBe(1);
    const shape = (detail: typeof original) =>
      detail?.exercises.map((entry) => [
        entry.exerciseId,
        entry.supersetGroup,
        entry.sets.map((set) => [set.setType, set.targetReps]),
      ]);
    expect(shape(duplicate)).toEqual(shape(original));
    expect(duplicate?.exercises[0]?.id).not.toBe(original?.exercises[0]?.id);
    expect(duplicatePlan(ctx, 'missing', 'x')).toBeNull();
  });

  it('renames and deletes a plan without touching workouts started from it', () => {
    const plan = createPlan(ctx, { name: 'Legs', exercises: legDay() });
    updatePlan(ctx, plan.id, { name: 'Lower body' });
    expect(getPlanDetail(ctx.db, plan.id)?.name).toBe('Lower body');

    const workout = startWorkout(ctx, { name: 'Lower body', planId: plan.id });
    deletePlan(ctx, plan.id);

    expect(getPlanDetail(ctx.db, plan.id)).toBeNull();
    const kept = getWorkoutDetail(ctx.db, workout.id);
    expect(kept?.planId).toBeNull();
    expect(kept?.exercises).toHaveLength(3);
  });
});

describe('folders', () => {
  it('lists folders in order with their plan counts', () => {
    const summer = createFolder(ctx, 'Summer');
    const routine = createFolder(ctx, 'Routine');
    createPlan(ctx, { name: 'Push', folderId: routine.id });
    createPlan(ctx, { name: 'Pull', folderId: routine.id });
    renameFolder(ctx, summer.id, ' Summer cut ');
    expect(getFolder(ctx.db, summer.id)?.name).toBe('Summer cut');
    expect(getFolder(ctx.db, 'missing')).toBeNull();

    expect(listFolders(ctx.db).map(({ name, planCount }) => [name, planCount])).toEqual([
      ['Summer cut', 0],
      ['Routine', 2],
    ]);

    reorderFolders(ctx, [routine.id, summer.id]);
    expect(names(listFolders(ctx.db))).toEqual(['Routine', 'Summer cut']);
  });

  it('positions plans per folder and moves them to the end of the target', () => {
    const folder = createFolder(ctx, 'Routine');
    const loose = createPlan(ctx, { name: 'Loose' });
    const push = createPlan(ctx, { name: 'Push', folderId: folder.id });
    expect([loose.position, push.position]).toEqual([0, 0]);

    movePlan(ctx, loose.id, folder.id);
    const moved = listPlans(ctx.db).find((plan) => plan.id === loose.id);
    expect(moved).toMatchObject({ folderId: folder.id, position: 1 });

    movePlan(ctx, loose.id, null);
    expect(listPlans(ctx.db).find((plan) => plan.id === loose.id)).toMatchObject({
      folderId: null,
      position: 0,
    });
  });

  it('reorders only the plans of the given folder', () => {
    const folder = createFolder(ctx, 'Routine');
    const a = createPlan(ctx, { name: 'A', folderId: folder.id });
    const b = createPlan(ctx, { name: 'B', folderId: folder.id });
    const loose = createPlan(ctx, { name: 'Loose' });

    reorderPlans(ctx, folder.id, [b.id, a.id, loose.id]);

    const plans = listPlans(ctx.db);
    expect(names(plans.filter((plan) => plan.folderId === folder.id))).toEqual(['B', 'A']);
    expect(plans.find((plan) => plan.id === loose.id)?.position).toBe(0);
  });

  it('keeps the plans of a deleted folder as loose plans after the existing ones', () => {
    const folder = createFolder(ctx, 'Old');
    createPlan(ctx, { name: 'Loose' });
    createPlan(ctx, { name: 'First', folderId: folder.id });
    createPlan(ctx, { name: 'Second', folderId: folder.id });

    deleteFolder(ctx, folder.id);

    expect(listFolders(ctx.db)).toEqual([]);
    expect(
      listPlans(ctx.db).map(({ name, folderId, position }) => [name, folderId, position]),
    ).toEqual([
      ['Loose', null, 0],
      ['First', null, 1],
      ['Second', null, 2],
    ]);
  });
});
