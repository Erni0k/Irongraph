import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { tileFrame, type TileSize } from '@/lib/tileGrid';

import { colors, layout, radii, spacing } from './theme';

type TileProps = {
  size: TileSize;
  /** Width of the grid the tile sits in, e.g. measured with `onLayout`. */
  gridWidth: number;
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
};

const GRADIENT = [colors.tileGradientTop, colors.tileGradientBottom] as const;

/** Graphite tile with a vertical gradient, a thin lighter edge and large corners. */
export function Tile({ size, gridWidth, children, style }: TileProps) {
  const frame = tileFrame(size, gridWidth, layout.gridGap);
  return (
    <LinearGradient colors={GRADIENT} style={[styles.tile, frame, style]}>
      {children}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  tile: {
    borderRadius: radii.xl,
    borderWidth: layout.hairline,
    borderColor: colors.border,
    padding: spacing.lg,
    overflow: 'hidden',
  },
});
