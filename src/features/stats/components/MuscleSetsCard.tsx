import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';

import { muscleOptions } from '@/features/exercises/options';
import { t } from '@/i18n';
import { monthText, weekText } from '@/i18n/dates';
import type { Day } from '@/lib/calendar';
import type { Muscle } from '@/lib/exerciseCatalog';
import {
  muscleTimeline,
  setsPerMuscle,
  trainedMuscles,
  type MuscleSets,
  type MuscleTimeline,
  type MuscleWorkout,
} from '@/lib/muscleStats';
import { rangeFirstDay, type TimeRange } from '@/lib/timeRange';
import { workoutsBetween } from '@/lib/workoutPeriods';
import { Card, MultiSelectField, RangeChips, Text } from '@/ui';
import { spacing } from '@/ui/theme';

import { useSlotPress } from '../useSlotPress';
import { MuscleBars } from './MuscleBars';

/** How many of the most trained muscles show until some are chosen. */
const DEFAULT_MUSCLES = 5;

const captionOf = ({ unit, start }: MuscleTimeline, slot: number | null) => {
  if (slot === null) {
    return t(unit === 'week' ? 'stats.totalByWeek' : 'stats.totalByMonth');
  }
  return unit === 'week' ? weekText(start + slot) : monthText(start + slot);
};

type MuscleSetsCardProps = {
  workouts: readonly MuscleWorkout[];
  /** The day of the first workout; the chart does not start earlier. */
  firstDay: Day;
  today: Day;
};

/** Sets per muscle over time, for the chosen muscles or the most trained ones. */
export function MuscleSetsCard({ workouts, firstDay, today }: MuscleSetsCardProps) {
  const [chosen, setChosen] = useState<Muscle[]>([]);
  const [range, setRange] = useState<TimeRange>('quarter');
  const start = Math.max(rangeFirstDay(range, today), firstDay);
  const totals = setsPerMuscle(workoutsBetween(workouts, start, today));
  const trained = trainedMuscles(totals);
  const muscles =
    chosen.length === 0
      ? trained.slice(0, DEFAULT_MUSCLES)
      : [...chosen].sort((a, b) => totals[b] - totals[a]);

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <Text variant="headline" style={styles.title}>
          {t('stats.setsPerMuscle')}
        </Text>
        <MultiSelectField
          trigger="chip"
          label={t('stats.muscles')}
          options={muscleOptions}
          selected={chosen}
          onChange={setChosen}
        />
      </View>
      {trained.length === 0 ? (
        <Text variant="caption" tone="secondary">
          {t('chart.empty')}
        </Text>
      ) : (
        <SetsChart
          muscles={muscles}
          totals={totals}
          timeline={muscleTimeline(workouts, start, today)}
        />
      )}
      <RangeChips selected={range} onSelect={setRange} />
    </Card>
  );
}

type SetsChartProps = {
  muscles: readonly Muscle[];
  totals: MuscleSets;
  timeline: MuscleTimeline;
};

/** A row of bars per muscle; touch and hold, then drag, to read a single week or month. */
function SetsChart({ muscles, totals, timeline }: SetsChartProps) {
  const [width, setWidth] = useState(0);
  const { slot, gesture } = useSlotPress(timeline.periods.length, width);
  const shown = slot === null ? totals : timeline.periods[slot]!;
  const barsOf = (muscle: Muscle) => timeline.periods.map((period) => period[muscle]);
  const max = Math.max(...muscles.flatMap(barsOf));
  return (
    <>
      <Text variant="caption" tone="secondary">
        {captionOf(timeline, slot)}
      </Text>
      <GestureDetector gesture={gesture}>
        <View style={styles.rows} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
          {muscles.map((muscle) => (
            <MuscleBars
              key={muscle}
              muscle={muscle}
              values={barsOf(muscle)}
              max={max}
              sets={shown[muscle]}
              highlighted={slot}
              width={width}
            />
          ))}
        </View>
      </GestureDetector>
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  title: {
    flex: 1,
  },
  rows: {
    gap: spacing.md,
  },
});
