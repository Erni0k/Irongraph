import bundled from '../../assets/data/exercises.json';
import { defaultExerciseType } from './defaultExerciseType';
import { parseLibrary } from './exerciseLibrary';

const valid = {
  exercises: [
    {
      id: 'Barbell_Squat',
      name: 'Barbell Squat',
      category: 'strength',
      equipment: 'barbell',
      force: 'push',
      primaryMuscles: ['quadriceps'],
      secondaryMuscles: ['glutes', 'lower_back'],
      instructions: ['Stand under the bar.'],
    },
  ],
};

describe('parseLibrary', () => {
  it('accepts well-formed data', () => {
    expect(parseLibrary(valid)).toEqual(valid.exercises);
  });

  it('treats missing vocabulary as unknown', () => {
    const [exercise] = valid.exercises;
    const parsed = parseLibrary({
      exercises: [{ ...exercise, category: null, equipment: undefined, force: null }],
    });
    expect(parsed[0]).toMatchObject({ category: null, equipment: null, force: null });
  });

  it.each([
    ['no exercise list', { revision: 'abc' }],
    ['an exercise without a name', { exercises: [{ id: 'x' }] }],
    ['an unknown category', { exercises: [{ ...valid.exercises[0], category: 'yoga' }] }],
    ['an unknown muscle', { exercises: [{ ...valid.exercises[0], primaryMuscles: ['wings'] }] }],
    ['bad instructions', { exercises: [{ ...valid.exercises[0], instructions: 'Squat.' }] }],
  ])('rejects data with %s', (_, json) => {
    expect(() => parseLibrary(json)).toThrow('Invalid exercise library');
  });
});

describe('bundled library', () => {
  const library = parseLibrary(bundled);

  it('is valid and large enough', () => {
    expect(library.length).toBeGreaterThan(800);
    expect(new Set(library.map((exercise) => exercise.id)).size).toBe(library.length);
    expect(library.every((exercise) => exercise.primaryMuscles.length > 0)).toBe(true);
  });

  it('gives every type to a plausible share of the library', () => {
    const counts = { weight_reps: 0, bodyweight_reps: 0, duration: 0, distance_duration: 0 };
    for (const exercise of library) {
      counts[defaultExerciseType(exercise)] += 1;
    }
    // Guards the heuristic against silent upstream vocabulary changes.
    expect(counts.weight_reps).toBeGreaterThan(library.length / 2);
    expect(counts.bodyweight_reps).toBeGreaterThan(50);
    expect(counts.duration).toBeGreaterThan(100);
    expect(counts.distance_duration).toBeGreaterThan(20);
  });

  it.each([
    ['Barbell_Squat', 'weight_reps'],
    ['Pullups', 'bodyweight_reps'],
    ['Plank', 'duration'],
    ['Running_Treadmill', 'distance_duration'],
    ['Hamstring-SMR', 'duration'],
    ['Front_Box_Jump', 'bodyweight_reps'],
    ['Overhead_Slam', 'weight_reps'],
  ])('types %s as %s', (id, type) => {
    const exercise = library.find((candidate) => candidate.id === id);
    expect(exercise && defaultExerciseType(exercise)).toBe(type);
  });
});
