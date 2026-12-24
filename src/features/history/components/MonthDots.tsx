import { Circle } from '@shopify/react-native-skia';

import { monthGrid, type Day, type Month } from '@/lib/calendar';
import { GlowCircle } from '@/ui';
import { colors, dotSizes, spacing } from '@/ui/theme';

export const DOT_SIZE = dotSizes.sm;

const RING_RADIUS = DOT_SIZE / 2 + spacing.xxs;
const RING_WIDTH = 1;

type MonthDotsProps = {
  month: Month;
  /** Days with a glowing dot. */
  marked: { has: (day: Day) => boolean };
  /** Later days have dimmer dots. */
  today: Day;
  /** Draws a ring around the dot of today. */
  ringToday?: boolean;
  /** Center of the dot in the first column and row. */
  x: number;
  y: number;
  columnWidth: number;
  rowHeight: number;
};

/** Skia drawing of a month: one dot for each day, in weeks from Monday to Sunday. */
export function MonthDots({
  month,
  marked,
  today,
  ringToday = false,
  x,
  y,
  columnWidth,
  rowHeight,
}: MonthDotsProps) {
  return monthGrid(month).map((week, row) =>
    week.map((day, column) => {
      if (day === null) {
        return null;
      }
      const cx = x + column * columnWidth;
      const cy = y + row * rowHeight;
      const glow = marked.has(day);
      const idleColor = day > today ? colors.dotAhead : colors.dotIdle;
      return [
        <GlowCircle
          key={day}
          cx={cx}
          cy={cy}
          size={DOT_SIZE}
          color={glow ? colors.glow : idleColor}
          glow={glow}
        />,
        ringToday && day === today ? (
          <Circle
            key="today"
            cx={cx}
            cy={cy}
            r={RING_RADIUS}
            style="stroke"
            strokeWidth={RING_WIDTH}
            color={colors.textPrimary}
          />
        ) : null,
      ];
    }),
  );
}
