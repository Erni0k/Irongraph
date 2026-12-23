import { dragTileIndex } from './tileDrag';
import type { TileSize } from './tileGrid';

// Small tiles are 100 wide and tall, so rows and columns are 110 apart.
const GRID = 210;
const GAP = 10;

const drag = (sizes: TileSize[], from: number, x: number, y: number) =>
  dragTileIndex(sizes, from, { x, y }, GRID, GAP);

describe('dragTileIndex', () => {
  it('stays until the tile is closer to another place', () => {
    const sizes: TileSize[] = ['small', 'small', 'small', 'small'];
    expect(drag(sizes, 0, 0, 0)).toBe(0);
    expect(drag(sizes, 0, 50, 0)).toBe(0);
    expect(drag(sizes, 0, 60, 0)).toBe(1);
    expect(drag(sizes, 0, 0, 60)).toBe(2);
    expect(drag(sizes, 0, 100, 100)).toBe(3);
    expect(drag(sizes, 3, -20, -40)).toBe(0);
  });

  it('moves a small tile past wide ones, also into the place next to a lone small one', () => {
    expect(drag(['small', 'wide', 'small'], 2, 105, 5)).toBe(1);
    expect(drag(['small', 'small', 'wide'], 0, 0, 215)).toBe(2);
    expect(drag(['small', 'wide', 'wide'], 0, 0, 120)).toBe(1);
  });

  it('never splits a pair of small tiles with a wide one', () => {
    // Before and after the second small tile, the wide one lands in the same row.
    expect(drag(['small', 'small', 'wide', 'wide'], 3, 0, 110)).toBe(2);
    expect(drag(['wide', 'small', 'small'], 0, 0, 100)).toBe(2);
  });

  it('keeps the last place when dragged far below the grid', () => {
    expect(drag(['wide', 'small', 'wide'], 1, 0, 5000)).toBe(2);
    expect(drag(['wide'], 0, 0, 5000)).toBe(0);
  });
});
