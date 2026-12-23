import { Canvas } from '@shopify/react-native-skia';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { DOT_SIZE, MonthDots } from '@/features/history/components/MonthDots';
import { tCount } from '@/i18n';
import { monthName } from '@/i18n/dates';
import { DAYS_PER_WEEK, firstDayOf, monthOf, WEEKS_PER_GRID, type Day } from '@/lib/calendar';
import { Text } from '@/ui';
import { glowGeometry, spacing } from '@/ui/theme';

import { TileCard } from '../TileCard';

/** Also spelled out in `tile.trainingDays`. */
const MONTHS = 3;
const MONTH_GAP = spacing.lg;
/** Room around the dots for the glow of the outer ones. */
const GLOW_MARGIN = Math.ceil(glowGeometry(DOT_SIZE).extent);

type DotCalendarTileProps = {
  trainingDays: ReadonlyMap<Day, unknown>;
  today: Day;
};

/** The last three months with a dot for each day, glowing on training days. */
export function DotCalendarTile({ trainingDays, today }: DotCalendarTileProps) {
  const router = useRouter();
  const [width, setWidth] = useState(0);
  const lastMonth = monthOf(today);
  const months = Array.from({ length: MONTHS }, (_, i) => lastMonth - MONTHS + 1 + i);
  const firstDay = firstDayOf(months[0]!);
  const trained = [...trainingDays.keys()].filter((day) => day >= firstDay && day <= today).length;

  const monthWidth = (width - MONTH_GAP * (MONTHS - 1)) / MONTHS;
  const dotSpacing = monthWidth / DAYS_PER_WEEK;
  const height = dotSpacing * WEEKS_PER_GRID;

  return (
    <TileCard
      onPress={() => router.navigate('/history')}
      accessibilityLabel={tCount('tile.trainingDays', trained)}
    >
      <View style={styles.names}>
        {months.map((month) => (
          <Text
            key={month}
            variant="caption"
            tone="secondary"
            numberOfLines={1}
            style={styles.name}
          >
            {monthName(month)}
          </Text>
        ))}
      </View>
      <View onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
        {width > 0 ? (
          <View style={{ height }}>
            <Canvas style={styles.dots}>
              {months.map((month, index) => (
                <MonthDots
                  key={month}
                  month={month}
                  marked={trainingDays}
                  today={today}
                  x={GLOW_MARGIN + index * (monthWidth + MONTH_GAP) + dotSpacing / 2}
                  y={GLOW_MARGIN + dotSpacing / 2}
                  columnWidth={dotSpacing}
                  rowHeight={dotSpacing}
                />
              ))}
            </Canvas>
          </View>
        ) : null}
      </View>
    </TileCard>
  );
}

const styles = StyleSheet.create({
  names: {
    flexDirection: 'row',
    gap: MONTH_GAP,
  },
  name: {
    flex: 1,
  },
  dots: {
    position: 'absolute',
    top: -GLOW_MARGIN,
    right: -GLOW_MARGIN,
    bottom: -GLOW_MARGIN,
    left: -GLOW_MARGIN,
  },
});
