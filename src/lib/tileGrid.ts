/** Dashboard tile sizes (SPEC §10): small is half the grid width, wide is the full width. */
export const TILE_SIZES = ['small', 'wide'] as const;
export type TileSize = (typeof TILE_SIZES)[number];

/** The slot of a tile in the grid; `low` and `tall` ones are wide with a height of their own. */
export type TileShape = TileSize | 'low' | 'tall';

/** A headline and a line of small text in a card, with room for a system font up to 1.3× larger. */
const LOW_HEIGHT = 84;
/** Room for a row of text below what a wide tile holds. */
const TALL_RATIO = 1.25;

export type TileFrame = {
  width: number;
  height: number;
};

/**
 * Frame of a tile in a two-column grid of the given width, where `gap` separates
 * the columns. Small tiles are square, and wide ones are as tall as they are.
 */
export function tileFrame(shape: TileShape, gridWidth: number, gap: number): TileFrame {
  'worklet';
  const wide = Math.max(0, gridWidth);
  const small = Math.max(0, (wide - gap) / 2);
  switch (shape) {
    case 'small':
      return { width: small, height: small };
    case 'wide':
      return { width: wide, height: small };
    case 'low':
      return { width: wide, height: LOW_HEIGHT };
    case 'tall':
      return { width: wide, height: small * TALL_RATIO };
  }
}

/** Top left corner of a tile in its grid. */
export type TilePosition = { x: number; y: number };

export type TileLayout = {
  /** One for each tile, in order. */
  positions: TilePosition[];
  height: number;
};

/**
 * Places tiles row by row in their order. A wide tile that follows a lone small one starts a
 * new row and leaves the place next to the small one empty.
 */
export function tileLayout(
  shapes: readonly TileShape[],
  gridWidth: number,
  gap: number,
): TileLayout {
  'worklet';
  const small = tileFrame('small', gridWidth, gap);
  /** Where the next row starts, and whether a small tile waits for another one above it. */
  let nextRow = 0;
  let halfFull = false;
  const positions = shapes.map((shape) => {
    if (shape === 'small' && halfFull) {
      halfFull = false;
      return { x: small.width + gap, y: nextRow - small.height - gap };
    }
    const position = { x: 0, y: nextRow };
    nextRow += tileFrame(shape, gridWidth, gap).height + gap;
    halfFull = shape === 'small';
    return position;
  });
  return { positions, height: Math.max(0, nextRow - gap) };
}
