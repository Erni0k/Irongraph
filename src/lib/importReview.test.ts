import type { MatchableExercise } from './exerciseMatching';
import { importedExerciseDraft, reviewNames } from './importReview';
import { makeImportedSet } from './testing/importedSet';
import type { ImportedWorkout } from './workoutImport';

const workout = (...names: string[]): ImportedWorkout => ({
  name: 'Legs',
  note: null,
  startedAt: 0,
  endedAt: 0,
  exercises: names.map((name) => ({
    name,
    supersetGroup: null,
    note: null,
    sets: [makeImportedSet({ weightKg: 50, reps: 5 })],
  })),
});

const exercise = (id: string, type: MatchableExercise['type']): MatchableExercise => ({
  id,
  libraryId: null,
  name: id,
  type,
  equipment: null,
});

describe('reviewNames', () => {
  const lift = exercise('lift', 'weight_reps');
  const run = exercise('run', 'distance_duration');
  const exercises = new Map([lift, run].map((entry) => [entry.id, entry]));
  const review = (remembered: [string, string][]) =>
    reviewNames([workout('A', 'B'), workout('A')], {
      exercises,
      remembered: new Map(remembered),
      match: () => ({ certainty: 'none' }),
    });

  it('lists every name once with its sets', () => {
    expect(review([]).map(({ name, setCount }) => [name, setCount])).toEqual([
      ['A', 2],
      ['B', 1],
    ]);
  });

  it('takes what the user decided, as long as it fits the sets', () => {
    expect(
      review([
        ['A', 'lift'],
        ['B', 'run'],
      ]).map(({ match }) => match),
    ).toEqual([{ certainty: 'sure', exercise: lift }, { certainty: 'none' }]);
    expect(review([['A', 'deleted']])[0]?.match).toEqual({ certainty: 'none' });
  });
});

describe('importedExerciseDraft', () => {
  it('starts from the name and the closest exercise', () => {
    expect(
      importedExerciseDraft('Moon Lift (Machine)', ['weight_reps', 'bodyweight_reps'], {
        primaryMuscles: ['glutes'],
        secondaryMuscles: ['hamstrings'],
      }),
    ).toEqual({
      name: 'Moon Lift (Machine)',
      type: 'weight_reps',
      primaryMuscles: ['glutes'],
      secondaryMuscles: ['hamstrings'],
      equipment: 'machine',
    });
    expect(importedExerciseDraft('Moon Lift', ['duration'], null)).toMatchObject({
      primaryMuscles: [],
      equipment: null,
    });
  });
});
