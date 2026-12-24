import { Canvas } from '@shopify/react-native-skia';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { DOT_SIZE, MonthDots } from '@/features/history/components/MonthDots';
import type { HistoryWorkout } from '@/features/history/useHistory';
import { t, tCount } from '@/i18n';
import { monthName } from '@/i18n/dates';
import { joinDetails } from '@/i18n/labels';
import {
  DAYS_PER_WEEK,
  firstDayOf,
  monthOf,
  weekOf,
  WEEKS_PER_GRID,
  type Day,
} from '@/lib/calendar';
import { workoutsInWeek } from '@/lib/workoutPeriods';
import { Text } from '@/ui';
import { glowGeometry, spacing } from '@/ui/theme';

import { TileDetail } from '../TileCard';
import { optionsRoom } from '../TileOptionsButton';
import { TileSurface } from '../TileSurface';
import { WeekRing } from '../WeekRing';

/** Also spelled out in `tile.trainingDays`. */
const MONTHS = 3;
const MONTH_GAP = spacing.lg;
/** Room around the dots for the glow of the outer ones. */
const GLOW_MARGIN = Math.ceil(glowGeometry(DOT_SIZE).extent);

type DotCalendarTileProps = {
  workouts: readonly HistoryWorkout[];
  trainingDays: ReadonlyMap<Day, unknown>;
  today: Day;
};

/** The last three months with a dot for each day, glowing on training days, and this week. */
export function DotCalendarTile({ workouts, trainingDays, today }: DotCalendarTileProps) {
  const router = useRouter();
  const [width, setWidth] = useState(0);
  const lastMonth = monthOf(today);
  const months = Array.from({ length: MONTHS }, (_, i) => lastMonth - MONTHS + 1 + i);
  const firstDay = firstDayOf(months[0]!);
  const trained = [...trainingDays.keys()].filter((day) => day >= firstDay && day <= today).length;

  /** Oldest first, as the week went. */
  const thisWeek = workoutsInWeek(workouts, weekOf(today)).reverse();

  const monthWidth = (width - MONTH_GAP * (MONTHS - 1)) / MONTHS;
  const dotSpacing = monthWidth / DAYS_PER_WEEK;
  const height = dotSpacing * WEEKS_PER_GRID;

  return (
    <TileSurface
      onPress={() => router.navigate('/history')}
      accessibilityLabel={joinDetails([
        tCount('tile.trainingDays', trained),
        tCount('tile.workoutsThisWeek', thisWeek.length),
      ])}
    >
      <View style={styles.names}>
        {months.map((month) => (
          <Text key={month} variant="caption" numberOfLines={1} style={styles.name}>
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
                  ringToday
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
      <ThisWeek workouts={thisWeek} />
    </TileSurface>
  );
}

/** How many workouts there were since Monday, and which. */
function ThisWeek({ workouts }: { workouts: readonly HistoryWorkout[] }) {
  return (
    <View style={[styles.week, optionsRoom]}>
      <WeekRing workouts={workouts.length} size="small" />
      <View style={styles.weekTexts}>
        <Text variant="headline" numberOfLines={1}>
          {t('tile.thisWeek')}
        </Text>
        <TileDetail>
          {workouts.length === 0
            ? t('tile.noWorkoutsThisWeek')
            : workouts.map(({ name }) => name).join(', ')}
        </TileDetail>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  names: {
    flexDirection: 'row',
    gap: MONTH_GAP,
  },
  name: {
    flex: 1,
    textAlign: 'center',
  },
  dots: {
    position: 'absolute',
    top: -GLOW_MARGIN,
    right: -GLOW_MARGIN,
    bottom: -GLOW_MARGIN,
    left: -GLOW_MARGIN,
  },
  week: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  weekTexts: {
    flex: 1,
    gap: spacing.xxs,
  },
});
