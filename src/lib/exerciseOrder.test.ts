import {
  linkedWithNext,
  linkWithNext,
  moveExercise,
  normalizeSupersets,
  removeExerciseAt,
  unlinkFromSuperset,
} from './exerciseOrder';

type Entry = { id: string; supersetGroup: number | null };

const list = (...ids: string[]): Entry[] => ids.map((id) => ({ id, supersetGroup: null }));
const groups = (entries: readonly Entry[]) => entries.map((entry) => entry.supersetGroup);
const ids = (entries: readonly Entry[]) => entries.map((entry) => entry.id);

describe('normalizeSupersets', () => {
  it('drops runs of one and renumbers runs from the top', () => {
    const rows = [5, 5, null, 2, 7, 7, 7, 5].map((supersetGroup) => ({ supersetGroup }));
    expect(normalizeSupersets(rows).map((row) => row.supersetGroup)).toEqual([
      1,
      1,
      null,
      null,
      2,
      2,
      2,
      null,
    ]);
  });

  it('splits a run interrupted by another exercise into two groups', () => {
    const rows = [1, 1, null, 1, 1].map((supersetGroup) => ({ supersetGroup }));
    expect(normalizeSupersets(rows).map((row) => row.supersetGroup)).toEqual([1, 1, null, 2, 2]);
  });

  it('keeps the identity of entries that do not change', () => {
    const entries: Entry[] = [
      { id: 'a', supersetGroup: null },
      { id: 'b', supersetGroup: 4 },
    ];
    const result = normalizeSupersets(entries);
    expect(result[0]).toBe(entries[0]);
    expect(result[1]).toEqual({ id: 'b', supersetGroup: null });
  });
});

describe('changing the exercise list', () => {
  it('links neighbours into supersets and merges groups', () => {
    let entries = linkWithNext(list('a', 'b', 'c', 'd'), 2);
    expect(groups(entries)).toEqual([null, null, 1, 1]);
    entries = linkWithNext(entries, 1);
    expect(groups(entries)).toEqual([null, 1, 1, 1]);
    expect(linkedWithNext(entries, 0)).toBe(false);
    expect(linkedWithNext(entries, 2)).toBe(true);
    expect(linkedWithNext(entries, 3)).toBe(false);
    expect(linkWithNext(entries, 3)).toEqual(entries);
  });

  it('unlinks an exercise and dissolves a superset left with one member', () => {
    let entries = linkWithNext(linkWithNext(list('a', 'b', 'c'), 0), 1);
    expect(groups(entries)).toEqual([1, 1, 1]);
    entries = unlinkFromSuperset(entries, 0);
    expect(groups(entries)).toEqual([null, 1, 1]);
    entries = unlinkFromSuperset(entries, 2);
    expect(groups(entries)).toEqual([null, null, null]);
  });

  it('moves exercises and keeps supersets contiguous', () => {
    let entries = moveExercise(linkWithNext(list('a', 'b', 'c'), 0), 0, 2);
    expect(ids(entries)).toEqual(['b', 'c', 'a']);
    expect(groups(entries)).toEqual([null, null, null]);

    entries = moveExercise(linkWithNext(list('a', 'b', 'c'), 1), 0, 2);
    expect(ids(entries)).toEqual(['b', 'c', 'a']);
    expect(groups(entries)).toEqual([1, 1, null]);
  });

  it('removes an exercise and fixes its superset', () => {
    const entries = removeExerciseAt(linkWithNext(list('a', 'b', 'c'), 0), 1);
    expect(ids(entries)).toEqual(['a', 'c']);
    expect(groups(entries)).toEqual([null, null]);
  });
});
