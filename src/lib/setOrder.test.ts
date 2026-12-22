import { activeSetId, restFollows } from './setOrder';
import { newSet, type LoggedExercise } from './workoutContent';

/** An exercise whose sets are `${id}1`, `${id}2`, ...; a number is when that set was done. */
function exercise(
  id: string,
  supersetGroup: number | null,
  sets: (number | null)[],
): LoggedExercise {
  return {
    id,
    exerciseId: id,
    supersetGroup,
    restSeconds: null,
    note: null,
    sets: sets.map((completedAt, index) => newSet(`${id}${index + 1}`, { completedAt })),
  };
}

describe('restFollows', () => {
  it('rests after every set outside supersets', () => {
    const content = [exercise('a', null, [null, null]), exercise('b', null, [null])];
    expect(['a1', 'a2', 'b1'].map((id) => restFollows(content, id))).toEqual([true, true, true]);
  });

  it('rests in a superset only after the last exercise of the round', () => {
    const content = [exercise('a', 1, [null, null]), exercise('b', 1, [null, null])];
    expect(['a1', 'b1', 'a2', 'b2'].map((id) => restFollows(content, id))).toEqual([
      false,
      true,
      false,
      true,
    ]);
  });

  it('rests when no other exercise of the superset has a set left in the round', () => {
    const content = [exercise('a', 1, [null, null]), exercise('b', 1, [null])];
    expect(restFollows(content, 'a1')).toBe(false);
    expect(restFollows(content, 'a2')).toBe(true);
  });

  it('keeps neighbouring supersets apart', () => {
    const content = [
      exercise('a', 1, [null]),
      exercise('b', 1, [null]),
      exercise('c', 2, [null]),
      exercise('d', 2, [null]),
    ];
    expect(restFollows(content, 'b1')).toBe(true);
  });

  it('is false for an unknown set', () => {
    expect(restFollows([], 'a1')).toBe(false);
  });
});

describe('activeSetId', () => {
  it('starts with the first set', () => {
    expect(activeSetId([exercise('a', null, [null, null])])).toBe('a1');
  });

  it('alternates between the exercises of a superset', () => {
    expect(activeSetId([exercise('a', 1, [1, null]), exercise('b', 1, [null, null])])).toBe('b1');
    expect(activeSetId([exercise('a', 1, [1, null]), exercise('b', 1, [2, null])])).toBe('a2');
  });

  it('follows the set done last, then returns to skipped ones', () => {
    const skipped = exercise('a', null, [null, null]);
    expect(activeSetId([skipped, exercise('b', null, [5, null])])).toBe('b2');
    expect(activeSetId([skipped, exercise('b', null, [5, 6])])).toBe('a1');
  });

  it('is null when everything is done or there is nothing to do', () => {
    expect(activeSetId([exercise('a', null, [1])])).toBeNull();
    expect(activeSetId([exercise('a', null, [])])).toBeNull();
    expect(activeSetId([])).toBeNull();
  });
});
