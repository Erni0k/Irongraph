import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';

import type { FolderWithCount } from '@/db/repositories/folders';
import { Text } from '@/ui';
import { colors, layout, opacities, radii, spacing } from '@/ui/theme';

import { folderItemsText } from '../format';

/** Proportions of the folder tab on top of the tile. */
const TAB_HEIGHT = 12;
const TAB_WIDTH_RATIO = 0.42;
const TAB_CURVE = 4;
const STROKE = 1;

/**
 * Outline of a folder: a body with large corners and a tab rising on the left, drawn inset by
 * half a stroke so the border is not clipped.
 */
function folderPath(width: number, height: number): string {
  const inset = STROKE / 2;
  const left = inset;
  const top = inset;
  const right = width - inset;
  const bottom = height - inset;
  const radius = radii.lg;
  const tabEnd = left + (right - left) * TAB_WIDTH_RATIO;
  const bodyTop = top + TAB_HEIGHT;
  return [
    `M ${left} ${top + radius}`,
    `A ${radius} ${radius} 0 0 1 ${left + radius} ${top}`,
    `H ${tabEnd - TAB_CURVE}`,
    `Q ${tabEnd} ${top} ${tabEnd + TAB_CURVE} ${top + TAB_CURVE}`,
    `L ${tabEnd + TAB_HEIGHT - TAB_CURVE} ${bodyTop - TAB_CURVE}`,
    `Q ${tabEnd + TAB_HEIGHT} ${bodyTop} ${tabEnd + TAB_HEIGHT + TAB_CURVE} ${bodyTop}`,
    `H ${right - radius}`,
    `A ${radius} ${radius} 0 0 1 ${right} ${bodyTop + radius}`,
    `V ${bottom - radius}`,
    `A ${radius} ${radius} 0 0 1 ${right - radius} ${bottom}`,
    `H ${left + radius}`,
    `A ${radius} ${radius} 0 0 1 ${left} ${bottom - radius}`,
    'Z',
  ].join(' ');
}

type FolderTileProps = {
  folder: FolderWithCount;
  width: number;
  onPress: () => void;
};

/** A folder-shaped tile: "Summer · No items", "Routine · 4 items". */
export function FolderTile({ folder, width, onPress }: FolderTileProps) {
  const height = layout.planTileHeight;
  const gradientId = `folder-${folder.id}`;
  const items = folderItemsText(folder.planCount);
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${folder.name}, ${items}`}
      style={({ pressed }) => [{ width, height }, pressed && styles.pressed]}
    >
      <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={colors.tileGradientTop} />
            <Stop offset="1" stopColor={colors.tileGradientBottom} />
          </LinearGradient>
        </Defs>
        <Path
          d={folderPath(width, height)}
          fill={`url(#${gradientId})`}
          stroke={colors.border}
          strokeWidth={STROKE}
        />
      </Svg>
      <View style={styles.content}>
        <Text variant="headline" numberOfLines={2}>
          {folder.name}
        </Text>
        <Text variant="caption" tone="secondary" numberOfLines={1}>
          {items}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressed: {
    opacity: opacities.pressed,
  },
  content: {
    flex: 1,
    justifyContent: 'flex-end',
    gap: spacing.xxs,
    padding: spacing.lg,
    paddingTop: TAB_HEIGHT + spacing.lg,
  },
});
