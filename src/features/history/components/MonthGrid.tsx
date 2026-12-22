import { Canvas } from '@shopify/react-native-skia';
import { Pressable, StyleSheet, View } from 'react-native';

import { fullDayText } from '@/i18n/dates';
import {
  DAYS_PER_WEEK,
  firstDayOf,
  monthGrid,
  WEEKS_PER_GRID,
  type Day,
  type Month,
} from '@/lib/calendar';
import { GlowCircle, Text } from '@/ui';
import { colors, dotSizes, glowGeometry, layout, opacities, radii, spacing } from '@/ui/theme';

const DOT_SIZE = dotSizes.sm;
/** Where the dot of a day sits in its cell, below the number. */
const DOT_CENTER_Y = layout.calendarDayHeight - spacing.sm;
const GRID_HEIGHT = WEEKS_PER_GRID * layout.calendarDayHeight;

/** Height of every month, with room for the glow of dots in the last week. */
export const MONTH_GRID_HEIGHT = GRID_HEIGHT + Math.ceil(glowGeometry(DOT_SIZE).extent);

/** How the days of a calendar look and what they do. */
export type CalendarDays = {
  today: Day;
  /** Shows a dot on every day, glowing on the days in this collection. */
  marked?: { has: (day: Day) => boolean };
  selected?: Day;
  isEnabled: (day: Day) => boolean;
  onPressDay: (day: Day) => void;
};

type MonthGridProps = CalendarDays & {
  month: Month;
  width: number;
};

/** One month in weeks from Monday. All dots share a canvas, which keeps paging smooth. */
export function MonthGrid({ month, width, marked, ...days }: MonthGridProps) {
  const weeks = monthGrid(month);
  const cellWidth = width / DAYS_PER_WEEK;
  return (
    <View style={{ width, height: MONTH_GRID_HEIGHT }}>
      {marked !== undefined ? (
        <Canvas style={styles.dots}>
          {weeks.map((week, row) =>
            week.map((day, column) =>
              day === null ? null : (
                <GlowCircle
                  key={day}
                  cx={(column + 0.5) * cellWidth}
                  cy={row * layout.calendarDayHeight + DOT_CENTER_Y}
                  size={DOT_SIZE}
                  color={marked.has(day) ? colors.glow : colors.dotIdle}
                  glow={marked.has(day)}
                />
              ),
            ),
          )}
        </Canvas>
      ) : null}
      {weeks.map((week, row) => (
        <View key={row} style={styles.week}>
          {week.map((day, column) =>
            day === null ? (
              <View key={column} style={styles.cell} />
            ) : (
              <DayCell key={column} day={day} dayOfMonth={day - firstDayOf(month) + 1} {...days} />
            ),
          )}
        </View>
      ))}
    </View>
  );
}

type DayCellProps = Omit<CalendarDays, 'marked'> & {
  day: Day;
  dayOfMonth: number;
};

function DayCell({ day, dayOfMonth, today, selected, isEnabled, onPressDay }: DayCellProps) {
  const enabled = isEnabled(day);
  return (
    <Pressable
      onPress={() => onPressDay(day)}
      disabled={!enabled}
      accessibilityRole="button"
      accessibilityLabel={fullDayText(day)}
      accessibilityState={{ disabled: !enabled, selected: day === selected }}
      style={({ pressed }) => [styles.cell, pressed && styles.pressed]}
    >
      <View
        style={[styles.number, day === today && styles.today, day === selected && styles.selected]}
      >
        <Text variant="caption" tone={enabled ? 'primary' : 'tertiary'}>
          {dayOfMonth}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  dots: {
    ...StyleSheet.absoluteFill,
  },
  week: {
    flexDirection: 'row',
  },
  cell: {
    flex: 1,
    height: layout.calendarDayHeight,
    alignItems: 'center',
    paddingTop: spacing.xs,
  },
  pressed: {
    opacity: opacities.pressed,
  },
  number: {
    minWidth: spacing.xxl,
    alignItems: 'center',
    borderRadius: radii.pill,
  },
  today: {
    borderWidth: layout.hairline,
    borderColor: colors.textSecondary,
  },
  selected: {
    backgroundColor: colors.borderStrong,
  },
});
