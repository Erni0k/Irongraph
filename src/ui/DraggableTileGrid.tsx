import { useLayoutEffect, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withSpring,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { moveItem } from '@/lib/reorder';
import { dragTileIndex } from '@/lib/tileDrag';
import { tileFrame, tileLayout, type TilePosition, type TileSize } from '@/lib/tileGrid';

import { moveActions, type MoveActions } from './moveActions';
import { layout, springs } from './theme';

/** Short enough to feel immediate, long enough to tell a hold from a scroll or a tap. */
const HOLD_MS = 300;
const HELD_SCALE = 1.04;

type GridTile = { id: string; size: TileSize };

type DraggableTileGridProps<T extends GridTile> = {
  tiles: readonly T[];
  /** The content of a tile, which should fill its parent and use `moveActions` when it is edited. */
  renderTile: (tile: T, moveActions: MoveActions) => ReactNode;
  /** A small tile that always stays behind all others, e.g. "+". */
  lastTile?: ReactNode;
  /** Called when a tile has been held long enough to follow the finger. */
  onLift: () => void;
  /** Called with the ids in their new order. The owner must pass the tiles in this order. */
  onReorder: (ids: string[]) => void;
};

/** A two-column grid of small and wide tiles. Hold a tile to drag it; the others make way. */
export function DraggableTileGrid<T extends GridTile>(props: DraggableTileGridProps<T>) {
  const [gridWidth, setGridWidth] = useState(0);
  return (
    <View onLayout={(event) => setGridWidth(event.nativeEvent.layout.width)}>
      {gridWidth > 0 ? <Tiles gridWidth={gridWidth} {...props} /> : null}
    </View>
  );
}

const LAST_TILE: GridTile = { id: 'last', size: 'small' };

type Places = { height: number; positions: Record<string, TilePosition> };

/** The height of the grid and where each tile belongs in it, by id. */
function placeTiles(tiles: readonly GridTile[], hasLastTile: boolean, gridWidth: number): Places {
  'worklet';
  const placed = hasLastTile ? [...tiles, LAST_TILE] : tiles;
  const sizes = placed.map(({ size }) => size);
  const { positions, height } = tileLayout(sizes, gridWidth, layout.gridGap);
  return {
    height,
    positions: Object.fromEntries(placed.map(({ id }, index) => [id, positions[index]!])),
  };
}

/**
 * The order of the tiles while one of them is dragged at `dragged`; the same array if it stays.
 * Not inlined in the gesture: React Compiler moves callbacks that capture nothing out of a
 * component, and then they are no longer part of the worklet.
 */
function orderWhileDragged(
  order: readonly GridTile[],
  id: string,
  dragged: TilePosition,
  gridWidth: number,
): readonly GridTile[] {
  'worklet';
  const sizes = order.map(({ size }) => size);
  const from = order.findIndex((tile) => tile.id === id);
  const to = dragTileIndex(sizes, from, dragged, gridWidth, layout.gridGap);
  return to === from ? order : moveItem(order, from, to);
}

/** The transform that springs a tile to its place. */
function settleAt({ x, y }: TilePosition) {
  'worklet';
  return [
    { translateX: withSpring(x, springs.snappy) },
    { translateY: withSpring(y, springs.snappy) },
  ];
}

type GridState = {
  gridWidth: number;
  /** The tiles in the order they show in: during a drag, ahead of what React knows. */
  slots: SharedValue<readonly GridTile[]>;
  places: SharedValue<Places>;
  /** The tile held last. It stays in front of the others while it settles. */
  front: SharedValue<string | null>;
};

function Tiles<T extends GridTile>({
  tiles,
  renderTile,
  lastTile,
  onLift,
  onReorder,
  gridWidth,
}: DraggableTileGridProps<T> & { gridWidth: number }) {
  const hasLastTile = lastTile != null;
  const slots = useSharedValue<readonly GridTile[]>(toSlots(tiles));
  useLayoutEffect(() => slots.set(toSlots(tiles)), [tiles, slots]);
  const places = useDerivedValue(() => placeTiles(slots.get(), hasLastTile, gridWidth));
  const front = useSharedValue<string | null>(null);
  const grid: GridState = { gridWidth, slots, places, front };

  const heightStyle = useAnimatedStyle(() => ({ height: places.get().height }));
  const { positions } = placeTiles(tiles, hasLastTile, gridWidth);

  const move = (from: number, to: number) =>
    onReorder(moveItem(tiles, from, to).map(({ id }) => id));
  const drop = (order: readonly GridTile[]) => {
    if (order.some(({ id }, index) => id !== tiles[index]?.id)) {
      onReorder(order.map(({ id }) => id));
    }
  };

  return (
    <Animated.View style={heightStyle}>
      {tiles.map((tile, index) => (
        <DraggableTile
          key={tile.id}
          id={tile.id}
          size={tile.size}
          home={positions[tile.id]!}
          grid={grid}
          onLift={onLift}
          onDrop={drop}
        >
          {renderTile(tile, moveActions(index, tiles.length, move))}
        </DraggableTile>
      ))}
      {hasLastTile ? (
        <LastTile home={positions[LAST_TILE.id]!} grid={grid}>
          {lastTile}
        </LastTile>
      ) : null}
    </Animated.View>
  );
}

const toSlots = (tiles: readonly GridTile[]): GridTile[] =>
  tiles.map(({ id, size }) => ({ id, size }));

type PlacedTileProps = {
  /** Where the tile belongs in the order React knows, for its first frame in the grid. */
  home: TilePosition;
  grid: GridState;
  children: ReactNode;
};

type DraggableTileProps = PlacedTileProps &
  GridTile & {
    onLift: () => void;
    onDrop: (order: readonly GridTile[]) => void;
  };

function DraggableTile({ id, size, home, grid, onLift, onDrop, children }: DraggableTileProps) {
  const { gridWidth, slots, places, front } = grid;
  const held = useSharedValue(false);
  const start = useSharedValue(home);
  const dragged = useSharedValue(home);

  const pan = usePanGesture({
    // Until then the finger scrolls the screen or taps the tile.
    activateAfterLongPress: HOLD_MS,
    onActivate: () => {
      'worklet';
      const position = places.get().positions[id] ?? home;
      start.set(position);
      dragged.set(position);
      held.set(true);
      front.set(id);
      scheduleOnRN(onLift);
    },
    onUpdate: ({ translationX, translationY }) => {
      'worklet';
      const { x, y } = start.get();
      const position = { x: x + translationX, y: y + translationY };
      dragged.set(position);
      const order = slots.get();
      const dragOrder = orderWhileDragged(order, id, position, gridWidth);
      if (dragOrder !== order) {
        slots.set(dragOrder);
      }
    },
    onDeactivate: () => {
      'worklet';
      held.set(false);
      scheduleOnRN(onDrop, slots.get());
    },
  });

  const style = useAnimatedStyle(() => {
    const zIndex = front.get() === id ? 1 : 0;
    if (held.get()) {
      const { x, y } = dragged.get();
      const scale = withSpring(HELD_SCALE, springs.snappy);
      return { zIndex, transform: [{ translateX: x }, { translateY: y }, { scale }] };
    }
    const position = places.get().positions[id] ?? home;
    return {
      zIndex,
      transform: [...settleAt(position), { scale: withSpring(1, springs.snappy) }],
    };
  });

  return (
    <GestureDetector gesture={pan}>
      <Animated.View
        style={[styles.tile, tileFrame(size, gridWidth, layout.gridGap), style]}
        exiting={FadeOut}
      >
        {children}
      </Animated.View>
    </GestureDetector>
  );
}

function LastTile({ home, grid: { gridWidth, places }, children }: PlacedTileProps) {
  const style = useAnimatedStyle(() => ({
    transform: settleAt(places.get().positions[LAST_TILE.id] ?? home),
  }));
  return (
    <Animated.View
      style={[styles.tile, tileFrame(LAST_TILE.size, gridWidth, layout.gridGap), style]}
      entering={FadeIn}
      exiting={FadeOut}
    >
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  tile: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
});
