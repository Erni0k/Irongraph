import { GripVertical } from 'lucide-react-native';
import { useLayoutEffect, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { t } from '@/i18n';
import { dragShift, dragTargetIndex } from '@/lib/reorder';

import { colors, layout, springs } from './theme';

const NO_ROW = -1;

type DraggableListProps<T> = {
  items: readonly T[];
  keyOf: (item: T) => string;
  /** Every row is exactly this tall, so the drop slot follows from the drag distance. */
  rowHeight: number;
  renderItem: (item: T) => ReactNode;
  /** Accessibility label of a row's drag handle, e.g. "Drag to move Squat". */
  handleLabel: (item: T) => string;
  /**
   * Called once a dragged row settles in a new slot. The owner must pass the reordered list as
   * a new `items` array: that is what clears the drag offsets.
   */
  onMove: (from: number, to: number) => void;
};

type DragState = {
  active: SharedValue<number>;
  target: SharedValue<number>;
  offset: SharedValue<number>;
};

function resetDrag({ active, target, offset }: DragState) {
  active.set(NO_ROW);
  target.set(NO_ROW);
  offset.set(0);
}

/**
 * A list reordered by dragging the grip at the end of each row. Rows make way while one is
 * dragged; the move is reported once the row settles. Screen readers get move up and down.
 */
export function DraggableList<T>({
  items,
  keyOf,
  rowHeight,
  renderItem,
  handleLabel,
  onMove,
}: DraggableListProps<T>) {
  const active = useSharedValue(NO_ROW);
  const target = useSharedValue(NO_ROW);
  const offset = useSharedValue(0);
  const drag: DragState = { active, target, offset };

  // Rows of a moved list render at their new slots; only then may the offsets go away.
  useLayoutEffect(() => resetDrag({ active, target, offset }), [items, active, target, offset]);

  const drop = (from: number, to: number) => {
    if (from === to) {
      resetDrag(drag);
    } else {
      onMove(from, to);
    }
  };

  return (
    <View>
      {items.map((item, index) => (
        <DraggableRow
          key={keyOf(item)}
          index={index}
          count={items.length}
          rowHeight={rowHeight}
          drag={drag}
          label={handleLabel(item)}
          onDrop={drop}
        >
          {renderItem(item)}
        </DraggableRow>
      ))}
    </View>
  );
}

type DraggableRowProps = {
  index: number;
  count: number;
  rowHeight: number;
  drag: DragState;
  label: string;
  onDrop: (from: number, to: number) => void;
  children: ReactNode;
};

function DraggableRow({
  index,
  count,
  rowHeight,
  drag,
  label,
  onDrop,
  children,
}: DraggableRowProps) {
  const { active, target, offset } = drag;

  const pan = usePanGesture({
    minDistance: 0,
    onActivate: () => {
      'worklet';
      active.set(index);
      target.set(index);
      offset.set(0);
    },
    onUpdate: (event) => {
      'worklet';
      offset.set(event.translationY);
      target.set(dragTargetIndex(index, event.translationY, rowHeight, count));
    },
    onDeactivate: () => {
      'worklet';
      const to = target.get();
      offset.set(
        withSpring((to - index) * rowHeight, springs.snappy, (finished) => {
          if (finished) {
            scheduleOnRN(onDrop, index, to);
          }
        }),
      );
    },
  });

  const style = useAnimatedStyle(() => {
    const from = active.get();
    if (from === index) {
      return { zIndex: 1, transform: [{ translateY: offset.get() }] };
    }
    if (from === NO_ROW) {
      return { zIndex: 0, transform: [{ translateY: 0 }] };
    }
    const shift = dragShift(index, from, target.get(), rowHeight);
    return { zIndex: 0, transform: [{ translateY: withSpring(shift, springs.snappy) }] };
  });

  const actions = [
    ...(index > 0 ? [{ name: 'moveUp', label: t('common.moveUp') }] : []),
    ...(index < count - 1 ? [{ name: 'moveDown', label: t('common.moveDown') }] : []),
  ];

  return (
    <Animated.View style={[styles.row, { height: rowHeight }, style]}>
      <View style={styles.content}>{children}</View>
      <GestureDetector gesture={pan}>
        <View
          style={styles.handle}
          accessible
          accessibilityLabel={label}
          accessibilityActions={actions}
          onAccessibilityAction={({ nativeEvent }) =>
            onDrop(index, nativeEvent.actionName === 'moveUp' ? index - 1 : index + 1)
          }
        >
          <GripVertical
            color={colors.textSecondary}
            size={layout.iconSize}
            strokeWidth={layout.iconStrokeWidth}
          />
        </View>
      </GestureDetector>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    borderBottomWidth: layout.hairline,
    borderBottomColor: colors.border,
  },
  content: {
    flex: 1,
  },
  handle: {
    width: layout.iconButtonSize,
    height: layout.iconButtonSize,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
