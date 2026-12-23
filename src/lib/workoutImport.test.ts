import type { ExerciseType } from './exerciseCatalog';
import { makeImportedSet } from './testing/importedSet';
import {
  fittingTypes,
  toFinishedWorkout,
  type ImportedSet,
  type ImportedWorkout,
} from './workoutImport';

describe('fittingTypes', () => {
  it.each<[string, Partial<ImportedSet>[], ExerciseType[]]>([
    ['weight and reps', [{ weightKg: 50, reps: 5 }], ['weight_reps', 'bodyweight_reps']],
    ['reps alone', [{ reps: 5 }], ['bodyweight_reps']],
    ['assistance', [{ weightKg: -20, reps: 5 }], ['bodyweight_reps']],
    ['time alone', [{ durationS: 60 }], ['duration', 'distance_duration']],
    ['distance and time', [{ durationS: 60, distanceM: 200 }], ['distance_duration']],
    [
      'an odd set out',
      [{ weightKg: 50, reps: 5 }, { weightKg: 50, reps: 5 }, { reps: 5 }],
      ['weight_reps', 'bodyweight_reps'],
    ],
  ])('takes types for %s', (_, sets, expected) => {
    expect(fittingTypes(sets.map(makeImportedSet))).toEqual(expected);
  });

  it('leaves the choice open when no type holds most of the sets', () => {
    expect(
      fittingTypes([makeImportedSet({ reps: 5 }), makeImportedSet({ durationS: 60 })]),
    ).toHaveLength(4);
  });
});

describe('toFinishedWorkout', () => {
  const convert = (workout: Partial<ImportedWorkout>, type: ExerciseType = 'weight_reps') => {
    let ids = 0;
    return toFinishedWorkout(
      { name: 'Legs', note: null, startedAt: 1000, endedAt: 5000, exercises: [], ...workout },
      {
        exerciseFor: (name) => ({ id: `exercise-${name}`, type }),
        defaultName: 'Workout',
        newId: () => `id-${(ids += 1)}`,
      },
    );
  };
  const entry = (name: string, supersetGroup: number | null, ...sets: Partial<ImportedSet>[]) => ({
    name,
    supersetGroup,
    note: null,
    sets: sets.map(makeImportedSet),
  });

  it('marks sets as done at the end and keeps their type and RPE', () => {
    const { exercises } = convert({
      exercises: [entry('a', null, { setType: 'warmup', weightKg: 20, reps: 10, rpe: 6 })],
    });
    expect(exercises[0]).toMatchObject({
      exerciseId: 'exercise-a',
      sets: [{ setType: 'warmup', weightKg: 20, reps: 10, rpe: 6, completedAt: 5000 }],
    });
  });

  it('stores only what the exercise type measures', () => {
    const { exercises } = convert(
      { exercises: [entry('a', null, { weightKg: 10, durationS: 60 })] },
      'duration',
    );
    expect(exercises[0]?.sets[0]).toMatchObject({ weightKg: null, durationS: 60 });
  });

  it('takes a body weight of 0 for no added load', () => {
    const { exercises } = convert(
      { exercises: [entry('a', null, { weightKg: 0, reps: 8 }, { weightKg: -20, reps: 8 })] },
      'bodyweight_reps',
    );
    expect(exercises[0]?.sets.map(({ weightKg }) => weightKg)).toEqual([null, -20]);
  });

  it('keeps reps without a weight as lifts of 0 kg', () => {
    const { exercises } = convert({ exercises: [entry('a', null, { reps: 8 })] });
    expect(exercises[0]?.sets[0]).toMatchObject({ weightKg: 0, reps: 8 });
  });

  it.each<[string, ExerciseType, Partial<ImportedSet>, Partial<ImportedSet>]>([
    ['assistance as a lift', 'weight_reps', { weightKg: -20, reps: 8 }, { weightKg: 0, reps: 8 }],
    ['a distance as time', 'duration', { durationS: 60, distanceM: 200 }, { durationS: 60 }],
  ])('does not store %s', (_, type, conflicting, fine) => {
    const { exercises } = convert({ exercises: [entry('a', null, conflicting, fine)] }, type);
    expect(exercises[0]?.sets).toHaveLength(1);
    expect(exercises[0]?.sets[0]).toMatchObject(fine);
  });

  it('drops sets and exercises without the values they need, and tidies the supersets left', () => {
    const { exercises } = convert({
      exercises: [
        entry('a', 1, { weightKg: 10, reps: 5 }, { durationS: 60 }),
        entry('b', 1, { durationS: 60 }),
        entry('c', 2, { weightKg: 10, reps: 5 }),
        entry('d', 2, { weightKg: 10, reps: 5 }),
      ],
    });
    expect(
      exercises.map(({ exerciseId, supersetGroup, sets }) => [
        exerciseId,
        supersetGroup,
        sets.length,
      ]),
    ).toEqual([
      ['exercise-a', null, 1],
      ['exercise-c', 1, 1],
      ['exercise-d', 1, 1],
    ]);
  });

  it('names a workout without a name', () => {
    expect(convert({ name: '' }).name).toBe('Workout');
  });
});
