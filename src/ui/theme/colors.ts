export const colors = {
  background: '#000000',

  surface: '#121214',
  surfaceRaised: '#1C1C1F',
  surfacePressed: '#26262A',
  tileGradientTop: '#1B1B1E',
  tileGradientBottom: '#0E0E10',

  border: '#2A2A2E',
  borderStrong: '#3A3A40',

  textPrimary: '#FFFFFF',
  textSecondary: '#A1A1A7',
  textTertiary: '#5F5F66',

  solid: '#FFFFFF',
  solidPressed: '#CFCFD4',

  glow: '#FFFFFF',
  dotIdle: '#2C2C31',
  ringTrack: '#232327',

  /** Muscles without any sets on the body map; trained ones go up to `solid`. */
  muscleIdle: '#34343A',
  /** Parts of the body map that are not muscles, like the head and hands. */
  bodyOutline: '#222226',

  /** Dims the screen behind sheets and dialogs. */
  scrim: 'rgba(0, 0, 0, 0.7)',
} as const;

export type ColorToken = keyof typeof colors;

/** A static color token, or `accent`, which follows the user's setting. */
export type ColorRole = ColorToken | 'accent';
