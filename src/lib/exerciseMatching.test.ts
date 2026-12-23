import bundled from '../../assets/data/exercises.json';
import { defaultExerciseType } from './defaultExerciseType';
import { EXERCISE_TYPES, type ExerciseType } from './exerciseCatalog';
import { parseLibrary } from './exerciseLibrary';
import {
  createExerciseMatcher,
  equipmentInName,
  type ExerciseMatch,
  type MatchableExercise,
} from './exerciseMatching';
import { HEVY_ALIASES } from './hevyAliases';

const library = parseLibrary(bundled).map((exercise) => ({
  ...exercise,
  libraryId: exercise.id,
  type: defaultExerciseType(exercise),
}));

const outcome = (match: ExerciseMatch<MatchableExercise>) =>
  match.certainty === 'none' ? 'none' : `${match.certainty}: ${match.exercise.name}`;

describe('createExerciseMatcher', () => {
  const match = createExerciseMatcher(library, HEVY_ALIASES);
  const matchAny = (name: string) => outcome(match(name, EXERCISE_TYPES));

  it.each([
    ['Face Pull', 'Face Pull'],
    ['Squat (Barbell)', 'Barbell Squat'],
    ['Bench Press (Barbell)', 'Barbell Bench Press - Medium Grip'],
    ['Bench Press - Close Grip (Barbell)', 'Close-Grip Barbell Bench Press'],
    ['Bench Press (Smith Machine)', 'Smith Machine Bench Press'],
    ['Hammer Curl (Dumbbell)', 'Hammer Curls'],
    ['Leg Extension (Machine)', 'Leg Extensions'],
    ['Push Up', 'Pushups'],
    ['Crunch', 'Crunches'],
  ])('recognizes %s by its words', (name, expected) => {
    expect(HEVY_ALIASES[name]).toBeUndefined();
    expect(matchAny(name)).toBe(`sure: ${expected}`);
  });

  it.each([
    ['Overhead Press (Barbell)', 'Standing Military Press'],
    ['Lateral Raise (Dumbbell)', 'Side Lateral Raise'],
  ])('knows %s by its alias', (name, expected) => {
    expect(matchAny(name)).toBe(`sure: ${expected}`);
  });

  it('only suggests an exercise with other equipment', () => {
    expect(matchAny('Hip Thrust (Machine)')).toBe('unsure: Barbell Hip Thrust');
    expect(matchAny('Hip Thrust')).toBe('unsure: Barbell Hip Thrust');
  });

  it('finds nothing for a name unlike any other', () => {
    expect(matchAny('Moon Boot Shuffle')).toBe('none');
    expect(matchAny('💪')).toBe('none');
  });

  it('matches only exercises that can hold the sets', () => {
    const cardio: ExerciseType[] = ['distance_duration'];
    expect(outcome(match('Air Bike', cardio))).toBe('sure: Fan Bike');
    expect(outcome(match('Squat (Barbell)', cardio))).toBe('none');
  });

  describe('with exercises of the user', () => {
    const own = (name: string): MatchableExercise => ({
      id: name,
      libraryId: null,
      name,
      type: 'weight_reps',
      equipment: 'machine',
    });
    const matchOwn = (name: string, ...names: string[]) =>
      outcome(createExerciseMatcher(names.map(own), {})(name, EXERCISE_TYPES));

    it('prefers the exact name', () => {
      expect(matchOwn('moon lift machine', 'Machine Moon Lifts', 'Moon Lift (Machine)')).toBe(
        'sure: Moon Lift (Machine)',
      );
    });

    it('asks when several exercises say the same', () => {
      expect(matchOwn('Moon Lift - Machine', 'Machine Moon Lift', 'Moon Lifts (Machine)')).toBe(
        'unsure: Machine Moon Lift',
      );
      expect(matchOwn('Moon Lift', 'Moon Lift', 'Moon-Lift')).toBe('unsure: Moon Lift');
    });

    it('does not mix up names in another script', () => {
      expect(matchOwn('Присед', 'Жим лёжа')).toBe('none');
    });
  });
});

describe('HEVY_ALIASES', () => {
  it('points to exercises of the bundled library', () => {
    const ids = new Set(library.map(({ id }) => id));
    expect(Object.values(HEVY_ALIASES).filter((id) => !ids.has(id))).toEqual([]);
  });

  it('lists only names that need it', () => {
    const matchByWords = createExerciseMatcher(library, {});
    const needless = Object.entries(HEVY_ALIASES).filter(([name, id]) => {
      const match = matchByWords(name, EXERCISE_TYPES);
      return match.certainty === 'sure' && match.exercise.id === id;
    });
    expect(needless).toEqual([]);
  });
});

describe('equipmentInName', () => {
  it('finds the equipment in any spelling', () => {
    expect(equipmentInName('Shrug (Dumbbell)')).toBe('dumbbell');
    expect(equipmentInName('Kettlebells Swing')).toBe('kettlebells');
    expect(equipmentInName('EZ-Bar Curl')).toBe('ez_curl_bar');
    expect(equipmentInName('Plank')).toBeNull();
  });
});
