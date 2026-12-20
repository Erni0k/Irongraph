import { Canvas, Path } from '@shopify/react-native-skia';
import { StyleSheet, View } from 'react-native';

import { Text } from './Text';
import { colors, type TextVariant } from './theme';

type RingProps = {
  /** Fraction of the ring to fill, 0..1. Values outside are clamped. */
  progress: number;
  label: string;
  size?: number;
  strokeWidth?: number;
  labelVariant?: TextVariant;
};

/** Full circle starting at 12 o'clock and running clockwise, so trimming fills it like a clock. */
function circlePath(size: number, strokeWidth: number): string {
  const center = size / 2;
  const radius = (size - strokeWidth) / 2;
  const top = center - radius;
  const bottom = center + radius;
  return [
    `M ${center} ${top}`,
    `A ${radius} ${radius} 0 1 1 ${center} ${bottom}`,
    `A ${radius} ${radius} 0 1 1 ${center} ${top}`,
  ].join(' ');
}

export function Ring({
  progress,
  label,
  size = 72,
  strokeWidth = 6,
  labelVariant = 'title',
}: RingProps) {
  const path = circlePath(size, strokeWidth);
  const end = Math.min(Math.max(progress, 0), 1);

  return (
    <View style={{ width: size, height: size }}>
      <Canvas style={StyleSheet.absoluteFill}>
        <Path path={path} style="stroke" strokeWidth={strokeWidth} color={colors.ringTrack} />
        {end > 0 ? (
          <Path
            path={path}
            style="stroke"
            strokeWidth={strokeWidth}
            strokeCap="round"
            color={colors.textPrimary}
            start={0}
            end={end}
          />
        ) : null}
      </Canvas>
      <View style={styles.center}>
        <Text variant={labelVariant}>{label}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
