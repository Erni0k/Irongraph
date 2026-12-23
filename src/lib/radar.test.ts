import { radarDirection, radarShape } from './radar';

describe('radar', () => {
  it('goes clockwise from the top', () => {
    const directions = [0, 1, 2, 3].map((index) => radarDirection(index, 4));
    const expected = [
      [0, -1],
      [1, 0],
      [0, 1],
      [-1, 0],
    ];
    directions.forEach(({ x, y }, index) => {
      expect(x).toBeCloseTo(expected[index]![0]!);
      expect(y).toBeCloseTo(expected[index]![1]!);
    });
  });

  it('puts the highest value at the edge and zero in the middle', () => {
    const distances = (values: number[], max: number) =>
      radarShape(values, max, 100).map(({ x, y }) => Math.hypot(x, y));
    expect(distances([10, 5, 0], 10).map(Math.round)).toEqual([100, 50, 0]);
    expect(distances([0, 0, 0], 0)).toEqual([0, 0, 0]);
  });
});
