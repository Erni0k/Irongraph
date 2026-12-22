import type { BoxShadowValue } from 'react-native';

/**
 * Halo around glowing dots (today, training days, new records, the active set).
 * Both scales are multiples of the dot size.
 */
const glow = {
  coreScale: 1.4,
  blurScale: 0.75,
  opacity: 0.6,
} as const;

const HALO_BLUR = 24;
const HALO_ALPHA = '66';

/** The same kind of halo around a whole surface, in a six-digit hex `color`. */
export const haloShadow = (color: string): BoxShadowValue => ({
  offsetX: 0,
  offsetY: 0,
  blurRadius: HALO_BLUR,
  color: `${color}${HALO_ALPHA}`,
});

/** A Gaussian blur is practically invisible past three sigmas. */
const BLUR_REACH = 3;

export type GlowGeometry = {
  radius: number;
  haloRadius: number;
  blur: number;
  opacity: number;
  /** How far the halo reaches past the dot's edge; a canvas must leave this much room. */
  extent: number;
};

export function glowGeometry(size: number): GlowGeometry {
  const radius = size / 2;
  const haloRadius = radius * glow.coreScale;
  const blur = size * glow.blurScale;
  return {
    radius,
    haloRadius,
    blur,
    opacity: glow.opacity,
    extent: haloRadius - radius + blur * BLUR_REACH,
  };
}
