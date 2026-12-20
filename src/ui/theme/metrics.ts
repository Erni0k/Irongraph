import { StyleSheet } from 'react-native';

export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const radii = {
  sm: 10,
  md: 16,
  lg: 24,
  xl: 28,
  pill: 999,
} as const;

export const dotSizes = {
  sm: 6,
  md: 8,
} as const;

export const layout = {
  screenPadding: spacing.lg,
  gridGap: spacing.md,
  hairline: StyleSheet.hairlineWidth,
  iconButtonSize: 44,
  iconSize: 22,
  iconStrokeWidth: 1.5,
  tabBarHeight: 64,
} as const;
