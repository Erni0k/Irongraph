import type { TextStyle } from 'react-native';

import { fonts } from './fonts';
import type { ColorRole } from './colors';

export const textVariants = {
  largeTitle: { fontFamily: fonts.bold, fontSize: 34, lineHeight: 41, letterSpacing: -0.6 },
  title: { fontFamily: fonts.semibold, fontSize: 22, lineHeight: 28, letterSpacing: -0.3 },
  headline: { fontFamily: fonts.semibold, fontSize: 17, lineHeight: 22, letterSpacing: -0.2 },
  body: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 22 },
  callout: { fontFamily: fonts.medium, fontSize: 15, lineHeight: 20 },
  caption: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 18 },
  label: { fontFamily: fonts.medium, fontSize: 11, lineHeight: 14, letterSpacing: 0.2 },
  metric: {
    fontFamily: fonts.semibold,
    fontSize: 40,
    lineHeight: 46,
    letterSpacing: -1,
    fontVariant: ['tabular-nums'],
  },
  // Its own spacing, as it is nested in a metric and would inherit the tight one.
  metricUnit: { fontFamily: fonts.medium, fontSize: 17, lineHeight: 22, letterSpacing: 0 },
  timer: {
    fontFamily: fonts.semibold,
    fontSize: 17,
    lineHeight: 22,
    fontVariant: ['tabular-nums'],
  },
  /** Metrics in a row, and the rest countdown: still readable at arm's length. */
  metricCompact: {
    fontFamily: fonts.semibold,
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: -0.5,
    fontVariant: ['tabular-nums'],
  },
} as const satisfies Record<string, TextStyle>;

export type TextVariant = keyof typeof textVariants;

/** Text tones and the color role each one resolves to. */
export const textTones = {
  primary: 'textPrimary',
  secondary: 'textSecondary',
  tertiary: 'textTertiary',
  accent: 'accent',
} as const satisfies Record<string, ColorRole>;

export type TextTone = keyof typeof textTones;
