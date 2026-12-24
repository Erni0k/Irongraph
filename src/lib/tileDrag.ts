import { moveItem } from './reorder';
import { tileLayout, type TilePosition, type TileShape } from './tileGrid';

/**
 * The index the tile at `from` should move to while it is dragged at `dragged`: the one that
 * would place it closest. Several can share a place, as a wide tile takes the same row before
 * and after the small one it pushes down; then the most compact grid wins, or else no move.
 */
export function dragTileIndex(
  shapes: readonly TileShape[],
  from: number,
  dragged: TilePosition,
  gridWidth: number,
  gap: number,
): number {
  'worklet';
  const placeAt = (index: number) => {
    const { positions, height } = tileLayout(moveItem(shapes, from, index), gridWidth, gap);
    const { x, y } = positions[index]!;
    return { index, height, distance: Math.hypot(x - dragged.x, y - dragged.y) };
  };
  let best = placeAt(from);
  for (let index = 0; index < shapes.length; index += 1) {
    const place = placeAt(index);
    if (
      place.distance < best.distance ||
      (place.distance === best.distance && place.height < best.height)
    ) {
      best = place;
    }
  }
  return best.index;
}
