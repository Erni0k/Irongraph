import {
  normalizeExerciseName,
  normalizeExerciseNote,
  sameExerciseDraft,
  toExerciseDraft,
  withPrimaryMuscles,
  sortMuscles,
  validateExerciseDraft,
  type ExerciseDraft,
} from './exerciseDraft';
import { MAX_EXERCISE_NAME_LENGTH } from './names';

const draft = (overrides: Partial<ExerciseDraft> = {}): ExerciseDraft => ({
  name: 'Landmine Press',
  type: 'weight_reps',
  primaryMuscles: ['shoulders'],
  secondaryMuscles: ['triceps'],
  equipment: 'barbell',
  ...overrides,
});

describe('validateExerciseDraft', () => {
  it('trims the name and collapses inner whitespace', () => {
    const result = validateExerciseDraft(draft({ name: '  Landmine   Press ' }));
    expect(result).toEqual({
      ok: true,
      value: {
        name: 'Landmine Press',
        type: 'weight_reps',
        primaryMuscles: ['shoulders'],
        secondaryMuscles: ['triceps'],
        equipment: 'barbell',
      },
    });
  });

  it('rejects a blank or too long name', () => {
    expect(validateExerciseDraft(draft({ name: '   ' }))).toEqual({
      ok: false,
      error: 'nameRequired',
    });
    expect(
      validateExerciseDraft(draft({ name: 'x'.repeat(MAX_EXERCISE_NAME_LENGTH + 1) })),
    ).toEqual({ ok: false, error: 'nameTooLong' });
    expect(validateExerciseDraft(draft({ name: 'x'.repeat(MAX_EXERCISE_NAME_LENGTH) })).ok).toBe(
      true,
    );
  });

  it('orders muscles, drops repeats and keeps a muscle only as primary', () => {
    const result = validateExerciseDraft(
      draft({
        primaryMuscles: ['triceps', 'chest', 'chest'],
        secondaryMuscles: ['shoulders', 'triceps', 'abdominals'],
      }),
    );
    expect(result.ok && result.value.primaryMuscles).toEqual(['chest', 'triceps']);
    expect(result.ok && result.value.secondaryMuscles).toEqual(['abdominals', 'shoulders']);
  });

  it('allows an exercise without muscles or equipment', () => {
    const result = validateExerciseDraft(
      draft({ primaryMuscles: [], secondaryMuscles: [], equipment: null }),
    );
    expect(result.ok).toBe(true);
  });
});

describe('sortMuscles', () => {
  it('returns muscles in catalog order, once each', () => {
    expect(sortMuscles(['traps', 'biceps', 'traps'])).toEqual(['biceps', 'traps']);
    expect(sortMuscles([])).toEqual([]);
  });
});

describe('normalizeExerciseNote', () => {
  it('trims the note and stores a blank one as null', () => {
    expect(normalizeExerciseNote('  seat on 4\n')).toBe('seat on 4');
    expect(normalizeExerciseNote(' \n ')).toBeNull();
  });
});

describe('withPrimaryMuscles', () => {
  it('sets the primary muscles and drops them from the secondary ones', () => {
    const next = withPrimaryMuscles(draft({ secondaryMuscles: ['triceps', 'chest'] }), ['chest']);
    expect(next.primaryMuscles).toEqual(['chest']);
    expect(next.secondaryMuscles).toEqual(['triceps']);
  });
});

describe('toExerciseDraft and sameExerciseDraft', () => {
  it('keeps only the editable fields and compares them', () => {
    const row = { ...draft(), id: 'id-1', note: 'seat on 4' };
    expect(toExerciseDraft(row)).toEqual(draft());
    expect(sameExerciseDraft(toExerciseDraft(row), draft())).toBe(true);
    expect(sameExerciseDraft(draft(), draft({ secondaryMuscles: [] }))).toBe(false);
    expect(sameExerciseDraft(draft(), draft({ name: 'Other' }))).toBe(false);
  });
});

describe('normalizeExerciseName', () => {
  it('trims and collapses inner whitespace', () => {
    expect(normalizeExerciseName('  Landmine \t  Press ')).toBe('Landmine Press');
  });
});
