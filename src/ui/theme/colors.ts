export const colors = {
  background: '#000000',

  surface: '#19191C',
  /** Controls: they stand out on the background, on cards and in dialogs alike. */
  surfaceRaised: '#26262A',
  surfacePressed: '#2E2E33',
  tileGradientTop: '#1F1F23',
  tileGradientBottom: '#19191C',

  border: '#2F2F34',
  borderStrong: '#44444B',

  // Readable (4.5:1) on every surface above; `colors.test.ts` checks it.
  textPrimary: '#FFFFFF',
  textSecondary: '#B2B2B8',
  textTertiary: '#95959C',

  solid: '#FFFFFF',
  solidPressed: '#CFCFD4',

  glow: '#FFFFFF',
  /** Days without a workout, and those still to come. */
  dotIdle: '#6A6A71',
  dotAhead: '#3A3A40',
  ringTrack: '#3A3A40',

  /** Muscles without any sets on the body map; trained ones go up to `solid`. */
  muscleIdle: '#3E3E45',
  /** Parts of the body map that are not muscles, like the head and hands. */
  bodyOutline: '#2C2C31',

  /** Dims the screen behind sheets and dialogs. */
  scrim: 'rgba(0, 0, 0, 0.7)',
} as const;

export type ColorToken = keyof typeof colors;

/** A static color token, or `accent`, which follows the user's setting. */
export type ColorRole = ColorToken | 'accent';
