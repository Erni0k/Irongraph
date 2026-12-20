import { Canvas } from '@shopify/react-native-skia';
import { StyleSheet, View } from 'react-native';

import { GlowCircle } from './GlowCircle';
import { dotSizes, glowGeometry, useColor, type ColorRole } from './theme';

const dotTones = {
  idle: 'dotIdle',
  bright: 'glow',
  accent: 'accent',
} as const satisfies Record<string, ColorRole>;

type GlowDotProps = {
  size?: number;
  tone?: keyof typeof dotTones;
  glow?: boolean;
};

/**
 * A single dot on its own canvas. The halo is drawn outside the dot's box,
 * so turning the glow on never shifts the surrounding layout.
 */
export function GlowDot({ size = dotSizes.md, tone = 'bright', glow = false }: GlowDotProps) {
  const color = useColor(dotTones[tone]);
  const margin = glow ? glowGeometry(size).extent : 0;
  const canvasSize = size + margin * 2;

  return (
    <View style={{ width: size, height: size }} pointerEvents="none">
      <Canvas
        style={[
          styles.canvas,
          { width: canvasSize, height: canvasSize, left: -margin, top: -margin },
        ]}
      >
        <GlowCircle cx={canvasSize / 2} cy={canvasSize / 2} size={size} color={color} glow={glow} />
      </Canvas>
    </View>
  );
}

const styles = StyleSheet.create({
  canvas: {
    position: 'absolute',
  },
});
