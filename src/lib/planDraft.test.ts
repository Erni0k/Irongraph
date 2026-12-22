import {
  addExercises,
  addSet,
  createKeySource,
  EMPTY_PLAN_DRAFT,
  removeSet,
  samePlanDraft,
  updateExerciseAt,
  withRest,
  toPlanDraft,
  updateSet,
  validatePlanDraft,
  type PlanDraft,
} from './planDraft';
import { MAX_PLAN_NAME_LENGTH } from './names';
import { plannedExercise } from './planContent';

const ids = (draft: PlanDraft) => draft.exercises.map((exercise) => exercise.exerciseId);

function draftOf(...exerciseIds: string[]): PlanDraft {
  return addExercises({ ...EMPTY_PLAN_DRAFT, name: 'Legs' }, exerciseIds, createKeySource());
}

describe('plan draft editing', () => {
  it('adds exercises with one empty normal set each', () => {
    const draft = draftOf('squat', 'curl');
    expect(ids(draft)).toEqual(['squat', 'curl']);
    expect(draft.exercises[0]?.sets).toEqual([
      {
        key: 'k2',
        setType: 'normal',
        targetReps: null,
        targetWeightKg: null,
        targetDurationS: null,
        targetDistanceM: null,
      },
    ]);
  });

  it('adds sets that repeat the last one and edits and removes sets', () => {
    const newKey = createKeySource();
    let draft = addExercises(EMPTY_PLAN_DRAFT, ['squat'], newKey);
    const edit = (update: Parameters<typeof updateExerciseAt>[2]) => {
      draft = updateExerciseAt(draft, 0, update);
    };
    edit((exercise) =>
      updateSet(exercise, 0, { setType: 'warmup', targetReps: 5, targetWeightKg: 100 }),
    );
    edit((exercise) => addSet(exercise, newKey));
    edit((exercise) => updateSet(exercise, 1, { setType: 'normal' }));
    edit((exercise) => addSet(exercise, newKey));
    const sets = draft.exercises[0]?.sets ?? [];
    expect(sets.map((set) => [set.setType, set.targetReps, set.targetWeightKg])).toEqual([
      ['warmup', 5, 100],
      ['normal', 5, 100],
      ['normal', 5, 100],
    ]);
    expect(new Set(sets.map((set) => set.key)).size).toBe(3);

    edit((exercise) => removeSet(exercise, 0));
    expect(draft.exercises[0]?.sets.map((set) => set.setType)).toEqual(['normal', 'normal']);
  });

  it('sets and clears a rest override', () => {
    const draft = updateExerciseAt(draftOf('a', 'b'), 1, (exercise) => withRest(exercise, 120));
    expect(draft.exercises.map((exercise) => exercise.restSeconds)).toEqual([null, 120]);
    const exercise = draft.exercises[1];
    expect(exercise && withRest(exercise, null).restSeconds).toBeNull();
  });
});

describe('plan draft conversion', () => {
  const stored = {
    name: 'Legs',
    note: null,
    exercises: [
      {
        exerciseId: 'squat',
        supersetGroup: null,
        restSeconds: 180,
        note: 'Belt',
        sets: [
          {
            setType: 'normal' as const,
            targetReps: 5,
            targetWeightKg: 120,
            targetDurationS: null,
            targetDistanceM: null,
          },
        ],
      },
    ],
  };

  it('round-trips stored content through the editor', () => {
    const draft = toPlanDraft(stored, createKeySource());
    expect(draft.note).toBe('');
    expect(draft.exercises[0]?.key).toBe('k1');
    expect(draft.exercises.map(plannedExercise)).toEqual(stored.exercises);
  });

  it('compares drafts without editor keys', () => {
    const a = toPlanDraft(stored, createKeySource());
    const b = toPlanDraft(stored, () => 'other');
    expect(samePlanDraft(a, b)).toBe(true);
    const changed = updateExerciseAt(a, 0, (exercise) => updateSet(exercise, 0, { targetReps: 6 }));
    expect(samePlanDraft(a, changed)).toBe(false);
    expect(samePlanDraft(a, { ...a, exercises: [] })).toBe(false);
    expect(samePlanDraft(a, { ...a, name: 'Lower' })).toBe(false);
  });
});

describe('validatePlanDraft', () => {
  it('trims the name and turns an empty note into null', () => {
    const result = validatePlanDraft({ name: '  Legs ', note: '  ', exercises: [] });
    expect(result).toEqual({ ok: true, value: { name: 'Legs', note: null, exercises: [] } });
  });

  it('rejects a blank or too long name', () => {
    expect(validatePlanDraft({ ...EMPTY_PLAN_DRAFT, name: ' ' })).toEqual({
      ok: false,
      error: 'nameRequired',
    });
    expect(
      validatePlanDraft({ ...EMPTY_PLAN_DRAFT, name: 'x'.repeat(MAX_PLAN_NAME_LENGTH + 1) }),
    ).toEqual({ ok: false, error: 'nameTooLong' });
  });
});
