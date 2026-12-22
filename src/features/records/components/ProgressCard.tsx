import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { t } from '@/i18n';
import { dayText } from '@/i18n/dates';
import { dayOf } from '@/lib/calendar';
import {
  metricSeries,
  SESSION_METRICS,
  type Session,
  type SessionMetric,
} from '@/lib/exerciseStats';
import type { FieldContext } from '@/lib/setFields';
import { rangeStart, TIME_RANGES, type TimeRange } from '@/lib/timeRange';
import { Card, Chip, Text, TimeChart, useToday } from '@/ui';
import { spacing } from '@/ui/theme';

import { METRIC_DISPLAY, metricLabel } from '../format';

const timeText = (time: number) => dayText(dayOf(time));

type ProgressCardProps = {
  sessions: readonly Session[];
  context: FieldContext;
};

/** One metric of an exercise over time, with a choice of metric and range. */
export function ProgressCard({ sessions, context }: ProgressCardProps) {
  const [metric, setMetric] = useState<SessionMetric>('heaviest_weight');
  const [range, setRange] = useState<TimeRange>('all');
  const today = useToday();
  const display = METRIC_DISPLAY[metric];
  const points = metricSeries(sessions, metric, rangeStart(range, today));
  return (
    <Card style={styles.card}>
      <Text variant="headline">{t('chart.title')}</Text>
      <View style={styles.chips}>
        {SESSION_METRICS.map((option) => (
          <Chip
            key={option}
            label={metricLabel(option)}
            selected={option === metric}
            onPress={() => setMetric(option)}
          />
        ))}
      </View>
      <TimeChart
        points={points}
        toAxis={(value) => display.axis(value, context.unit)}
        formatValue={(value) => display.text(value, context)}
        formatTime={timeText}
        emptyText={t('chart.empty')}
      />
      <View style={styles.chips}>
        {TIME_RANGES.map((option) => (
          <Chip
            key={option}
            label={t(`timeRange.${option}`)}
            selected={option === range}
            onPress={() => setRange(option)}
          />
        ))}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.lg,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
});
