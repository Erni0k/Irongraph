/** Dashboard tile sizes (SPEC §10): small is half the grid width, wide is the full width. */
export type TileSize = 'small' | 'wide';

export type TileFrame = {
  width: number;
  height: number;
};

/**
 * Frame of a tile in a two-column grid of the given width, where `gap` separates
 * the columns. Every tile is as tall as a small tile is wide, so rows line up.
 */
export function tileFrame(size: TileSize, gridWidth: number, gap: number): TileFrame {
  const wide = Math.max(0, gridWidth);
  const small = Math.max(0, (wide - gap) / 2);
  return { width: size === 'wide' ? wide : small, height: small };
}
