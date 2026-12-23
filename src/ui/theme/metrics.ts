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

/** The least height and width of anything tappable; smaller controls add `hitSlop`. */
const TOUCH_TARGET = 44;
const CHIP_HEIGHT = 36;

export const layout = {
  screenPadding: spacing.lg,
  gridGap: spacing.md,
  hairline: StyleSheet.hairlineWidth,
  touchTarget: TOUCH_TARGET,
  iconButtonSize: TOUCH_TARGET,
  iconSize: 22,
  /** Small round buttons on the corners of a tile. */
  badgeSize: 28,
  badgeIconSize: 16,
  iconStrokeWidth: 1.5,
  tabBarHeight: 64,
  /** Buttons, text fields and the search field. */
  controlHeight: 48,
  chipHeight: CHIP_HEIGHT,
  /** Makes controls the size of a chip easy to hit. */
  chipHitSlop: (TOUCH_TARGET - CHIP_HEIGHT) / 2,
  /** Exercise rows; fixed so long lists can skip measuring. */
  listRowHeight: 64,
  listSectionHeight: 40,
  /** Workouts in the history list; fixed for the same reason. */
  workoutCardHeight: 96,
  calendarDayHeight: TOUCH_TARGET,
  chartHeight: 180,
  exerciseAnimationHeight: 240,
  /** The front and back view side by side, about as wide as a card on a common phone. */
  bodyMapHeight: 264,
  muscleBarsHeight: 32,
  /** Keeps dialogs narrow on a wide screen. */
  dialogMaxWidth: 400,
  /** The days on the volume tile. */
  volumeBarsWidth: 128,
  volumeBarsHeight: 64,
  /** Folder and plan tiles on the Plans screen. */
  planTileHeight: 128,
} as const;

export const opacities = {
  /** Controls that cannot be used right now. */
  disabled: 0.4,
  /** Rows that dim while pressed instead of changing their background. */
  pressed: 0.6,
  /** Archived items in lists, and bars next to a highlighted one. */
  muted: 0.5,
} as const;
