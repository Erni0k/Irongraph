import { BlurMask, Circle } from '@shopify/react-native-skia';

import { glowGeometry } from './theme';

type GlowCircleProps = {
  cx: number;
  cy: number;
  size: number;
  color: string;
  glow?: boolean;
};

/**
 * Skia drawing of a dot with an optional halo. Works inside any `Canvas`, so a
 * view with many dots (e.g. a calendar) can draw them all on one canvas.
 * Leave `glowGeometry(size).extent` of room around a glowing dot.
 */
export function GlowCircle({ cx, cy, size, color, glow = false }: GlowCircleProps) {
  const { radius, haloRadius, blur, opacity } = glowGeometry(size);
  return (
    <>
      {glow ? (
        <Circle cx={cx} cy={cy} r={haloRadius} color={color} opacity={opacity}>
          <BlurMask blur={blur} style="normal" />
        </Circle>
      ) : null}
      <Circle cx={cx} cy={cy} r={radius} color={color} />
    </>
  );
}
