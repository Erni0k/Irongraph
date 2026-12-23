/** Dashboard tile sizes (SPEC §10): small is half the grid width, wide is the full width. */
export const TILE_SIZES = ['small', 'wide'] as const;
export type TileSize = (typeof TILE_SIZES)[number];

export type TileFrame = {
  width: number;
  height: number;
};

/**
 * Frame of a tile in a two-column grid of the given width, where `gap` separates
 * the columns. Every tile is as tall as a small tile is wide, so rows line up.
 */
export function tileFrame(size: TileSize, gridWidth: number, gap: number): TileFrame {
  'worklet';
  const wide = Math.max(0, gridWidth);
  const small = Math.max(0, (wide - gap) / 2);
  return { width: size === 'wide' ? wide : small, height: small };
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
export function tileLayout(sizes: readonly TileSize[], gridWidth: number, gap: number): TileLayout {
  'worklet';
  const { width, height } = tileFrame('small', gridWidth, gap);
  let row = 0;
  let column = 0;
  const positions = sizes.map((size) => {
    if (size === 'wide' && column === 1) {
      row += 1;
      column = 0;
    }
    const position = { x: column * (width + gap), y: row * (height + gap) };
    column += size === 'wide' ? 2 : 1;
    if (column === 2) {
      row += 1;
      column = 0;
    }
    return position;
  });
  const rows = column === 0 ? row : row + 1;
  return { positions, height: rows === 0 ? 0 : rows * (height + gap) - gap };
}
