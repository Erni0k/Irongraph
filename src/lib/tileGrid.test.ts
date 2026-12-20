import { tileFrame } from './tileGrid';

describe('tileFrame', () => {
  it('makes a small tile half the grid minus the gap, and square', () => {
    expect(tileFrame('small', 352, 12)).toEqual({ width: 170, height: 170 });
  });

  it('makes a wide tile span the grid at the small tile height', () => {
    expect(tileFrame('wide', 352, 12)).toEqual({ width: 352, height: 170 });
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
