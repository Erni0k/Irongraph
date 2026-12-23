import {
  addExercises,
  addSet,
  findSet,
  newSet,
  removeExercise,
  removeSet,
  replaceExercise,
  updateSet,
  type LoggedExercise,
  type SetValues,
} from './workoutContent';

function exercise(id: string, sets: Partial<SetValues>[]): LoggedExercise {
  return {
    id,
    exerciseId: `exercise-${id}`,
    supersetGroup: null,
    restSeconds: null,
    note: null,
    sets: sets.map((set, index) => newSet(`${id}${index + 1}`, set)),
  };
}

const ids = () => {
  let next = 0;
  return () => `new${(next += 1)}`;
};

describe('exercises of a workout', () => {
  it('adds exercises at the end with one empty set each', () => {
    const content = addExercises([exercise('a', [])], ['squat', 'curl'], ids());
    expect(content.map((entry) => entry.exerciseId)).toEqual(['exercise-a', 'squat', 'curl']);
    expect(content[1]?.sets).toEqual([newSet('new2')]);
  });

  it('removes an exercise and dissolves its superset', () => {
    const content = [
      { ...exercise('a', []), supersetGroup: 1 },
      { ...exercise('b', []), supersetGroup: 1 },
    ];
    expect(removeExercise(content, 'a')).toEqual([exercise('b', [])]);
    expect(removeExercise(content, 'missing')).toEqual(content);
  });

  it('replaces an exercise, keeping done sets and clearing the values of open ones', () => {
    const entry = exercise('a', [
      { weightKg: 60, reps: 5, completedAt: 1 },
      { setType: 'drop', weightKg: 50, reps: 8 },
    ]);
    const replaced = replaceExercise({ ...entry, restSeconds: 120 }, 'press', true);
    expect(replaced).toMatchObject({ id: 'a', exerciseId: 'press', restSeconds: 120 });
    expect(replaced.sets).toEqual([entry.sets[0], newSet('a2', { setType: 'drop' })]);
  });

  it('starts every set over when the new exercise is measured differently', () => {
    const entry = exercise('a', [{ weightKg: 60, reps: 5, completedAt: 1 }]);
    expect(replaceExercise(entry, 'plank', false).sets).toEqual([newSet('a1')]);
  });
});

describe('sets of a workout', () => {
  it('finds a set with its exercise and its place there', () => {
    const content = [exercise('a', [{}]), exercise('b', [{}, { reps: 5 }])];
    expect(findSet(content, 'b2')).toEqual({
      entry: content[1],
      index: 1,
      set: content[1]!.sets[1],
    });
    expect(findSet(content, 'gone')).toBeNull();
  });

  it('adds a set with the last values, but not its type, effort or tick', () => {
    const entry = exercise('a', [
      { setType: 'failure', weightKg: 60, reps: 5, rpe: 10, completedAt: 1 },
    ]);
    expect(addSet(entry, 'x').sets[1]).toEqual(newSet('x', { weightKg: 60, reps: 5 }));
  });

  it('adds an empty set first and after a warm-up', () => {
    expect(addSet(exercise('a', []), 'x').sets).toEqual([newSet('x')]);
    const warm = exercise('a', [{ setType: 'warmup', weightKg: 20, reps: 10 }]);
    expect(addSet(warm, 'x').sets[1]).toEqual(newSet('x'));
  });

  it('edits and removes a set, leaving other exercises untouched', () => {
    const content = [exercise('a', [{}, {}]), exercise('b', [{}])];
    const edited = updateSet(content, 'a2', { reps: 8 });
    expect(edited[0]?.sets[1]?.reps).toBe(8);
    expect(edited[0]?.sets[0]).toBe(content[0]?.sets[0]);
    expect(edited[1]).toBe(content[1]);
    expect(removeSet(content, 'a1')[0]?.sets.map((set) => set.id)).toEqual(['a2']);
  });
});
