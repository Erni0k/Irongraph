import { SlidersHorizontal } from 'lucide-react-native';
import { Pressable, StyleSheet, View, type ViewStyle } from 'react-native';

import { t } from '@/i18n';
import type { TileShape } from '@/lib/tileGrid';
import { colors, layout, opacities, spacing } from '@/ui/theme';

const ICON_SIZE = 20;
const EDGE_GAP = spacing.xs;

/** For what is in the same row as the button, which lies over the tile. */
export const optionsRoom: ViewStyle = {
  paddingRight: EDGE_GAP + layout.touchTarget - layout.cardPadding,
};

/** Next to the value on top, or next to the only row of a low tile and the last of a tall one. */
const PLACES: Record<TileShape, ViewStyle> = {
  small: { justifyContent: 'flex-start', paddingVertical: spacing.xs },
  wide: { justifyContent: 'flex-start', paddingVertical: spacing.xs },
  low: { justifyContent: 'center' },
  tall: { justifyContent: 'flex-end', paddingVertical: layout.cardPadding },
};

type TileOptionsButtonProps = {
  /** The name of the tile. */
  name: string;
  shape: TileShape;
  onPress: () => void;
};

/** Opens the options of a tile, over its right edge. The tile leaves `optionsRoom` for it. */
export function TileOptionsButton({ name, shape, onPress }: TileOptionsButtonProps) {
  return (
    <View style={[styles.column, PLACES[shape]]}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={t('dashboard.tileOptions', { name })}
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}
      >
        <SlidersHorizontal
          color={colors.textTertiary}
          size={ICON_SIZE}
          strokeWidth={layout.iconStrokeWidth}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  column: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    right: EDGE_GAP,
    pointerEvents: 'box-none',
  },
  button: {
    width: layout.touchTarget,
    height: layout.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: opacities.pressed,
  },
});
