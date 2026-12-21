import { defaultExerciseType, type ExerciseTypeHints } from './defaultExerciseType';

const hints = (overrides: Partial<ExerciseTypeHints>): ExerciseTypeHints => ({
  category: 'strength',
  equipment: 'barbell',
  force: 'push',
  ...overrides,
});

describe('defaultExerciseType', () => {
  it('times stretches, whatever the equipment', () => {
    expect(defaultExerciseType(hints({ category: 'stretching', equipment: 'foam_roll' }))).toBe(
      'duration',
    );
    expect(defaultExerciseType(hints({ category: 'stretching', equipment: 'body_only' }))).toBe(
      'duration',
    );
  });

  it('logs cardio as distance and time, also without equipment', () => {
    expect(defaultExerciseType(hints({ category: 'cardio', equipment: 'machine' }))).toBe(
      'distance_duration',
    );
    expect(defaultExerciseType(hints({ category: 'cardio', equipment: 'body_only' }))).toBe(
      'distance_duration',
    );
  });

  it('logs body-weight movements as reps and static body-weight holds as time', () => {
    expect(defaultExerciseType(hints({ equipment: 'body_only', force: 'pull' }))).toBe(
      'bodyweight_reps',
    );
    expect(
      defaultExerciseType(
        hints({ category: 'plyometrics', equipment: 'body_only', force: 'push' }),
      ),
    ).toBe('bodyweight_reps');
    expect(defaultExerciseType(hints({ equipment: 'body_only', force: 'static' }))).toBe(
      'duration',
    );
  });

  it('logs jumps over boxes, cones and hurdles as body-weight reps, loaded throws as weight', () => {
    expect(defaultExerciseType(hints({ category: 'plyometrics', equipment: 'other' }))).toBe(
      'bodyweight_reps',
    );
    expect(
      defaultExerciseType(hints({ category: 'plyometrics', equipment: 'medicine_ball' })),
    ).toBe('weight_reps');
  });

  it('logs loaded strength work as weight and reps, static loaded holds included', () => {
    expect(defaultExerciseType(hints({}))).toBe('weight_reps');
    expect(
      defaultExerciseType(hints({ category: 'strongman', equipment: 'other', force: 'static' })),
    ).toBe('weight_reps');
  });

  it('falls back to weight and reps when nothing is known', () => {
    expect(defaultExerciseType({ category: null, equipment: null, force: null })).toBe(
      'weight_reps',
    );
  });
});
