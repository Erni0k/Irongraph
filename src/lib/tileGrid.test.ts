import { tileFrame, tileLayout } from './tileGrid';

describe('tileFrame', () => {
  it('makes a small tile half the grid minus the gap, and square', () => {
    expect(tileFrame('small', 352, 12)).toEqual({ width: 170, height: 170 });
  });

  it('makes a wide tile span the grid at the small tile height', () => {
    expect(tileFrame('wide', 352, 12)).toEqual({ width: 352, height: 170 });
  });

  it('gives low and tall tiles the full width and a height of their own', () => {
    expect(tileFrame('low', 352, 12)).toEqual({ width: 352, height: 84 });
    expect(tileFrame('tall', 352, 12)).toEqual({ width: 352, height: 212.5 });
  });

  it('fits two small tiles and the gap exactly into the grid', () => {
    const { width } = tileFrame('small', 361, 12);
    expect(width * 2 + 12).toBeCloseTo(361);
  });

  it('never returns negative sizes', () => {
    expect(tileFrame('small', 8, 12)).toEqual({ width: 0, height: 0 });
    expect(tileFrame('wide', -10, 12)).toEqual({ width: 0, height: 0 });
  });
});

describe('tileLayout', () => {
  // Small tiles are 100 wide and tall.
  const layoutOf = (...sizes: Parameters<typeof tileLayout>[0]) => tileLayout(sizes, 210, 10);

  it('fills rows from the left', () => {
    expect(layoutOf('small', 'small', 'wide', 'small')).toEqual({
      positions: [
        { x: 0, y: 0 },
        { x: 110, y: 0 },
        { x: 0, y: 110 },
        { x: 0, y: 220 },
      ],
      height: 320,
    });
  });

  it('starts a new row for a wide tile after a lone small one', () => {
    expect(layoutOf('small', 'wide')).toEqual({
      positions: [
        { x: 0, y: 0 },
        { x: 0, y: 110 },
      ],
      height: 210,
    });
  });

  it('starts each row below the previous one, whatever its height', () => {
    expect(layoutOf('tall', 'small', 'low', 'small', 'small')).toEqual({
      positions: [
        { x: 0, y: 0 },
        { x: 0, y: 135 },
        { x: 0, y: 245 },
        { x: 0, y: 339 },
        { x: 110, y: 339 },
      ],
      height: 439,
    });
  });

  it('has no height without tiles', () => {
    expect(layoutOf()).toEqual({ positions: [], height: 0 });
  });
});
