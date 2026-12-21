import { dragShift, dragTargetIndex, moveItem } from './reorder';

describe('moveItem', () => {
  it('moves an item down or up', () => {
    expect(moveItem(['a', 'b', 'c', 'd'], 0, 2)).toEqual(['b', 'c', 'a', 'd']);
    expect(moveItem(['a', 'b', 'c', 'd'], 3, 1)).toEqual(['a', 'd', 'b', 'c']);
  });

  it('returns an unchanged copy for no-op and out-of-range moves', () => {
    const items = ['a', 'b'];
    expect(moveItem(items, 1, 1)).toEqual(items);
    expect(moveItem(items, -1, 0)).toEqual(items);
    expect(moveItem(items, 0, 2)).toEqual(items);
    expect(moveItem(items, 0, 0)).not.toBe(items);
  });
});

describe('dragTargetIndex', () => {
  it('snaps to the nearest slot and stays within the list', () => {
    expect(dragTargetIndex(1, 0, 50, 4)).toBe(1);
    expect(dragTargetIndex(1, 24, 50, 4)).toBe(1);
    expect(dragTargetIndex(1, 26, 50, 4)).toBe(2);
    expect(dragTargetIndex(1, -80, 50, 4)).toBe(0);
    expect(dragTargetIndex(1, 500, 50, 4)).toBe(3);
    expect(dragTargetIndex(1, -500, 50, 4)).toBe(0);
    expect(dragTargetIndex(0, 10, 0, 4)).toBe(0);
  });
});

describe('dragShift', () => {
  it('moves the rows between the slots aside', () => {
    expect([0, 1, 2, 3].map((index) => dragShift(index, 0, 2, 50))).toEqual([0, -50, -50, 0]);
    expect([0, 1, 2, 3].map((index) => dragShift(index, 3, 1, 50))).toEqual([0, 50, 50, 0]);
    expect([0, 1, 2].map((index) => dragShift(index, 1, 1, 50))).toEqual([0, 0, 0]);
  });
});
