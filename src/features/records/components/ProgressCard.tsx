import { useState } from 'react';
import { StyleSheet } from 'react-native';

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
import { rangeStart, type TimeRange } from '@/lib/timeRange';
import { Card, ChoiceChips, RangeChips, Text, TimeChart, useToday } from '@/ui';
import { spacing } from '@/ui/theme';

import { METRIC_DISPLAY, metricLabel } from '../format';

const METRIC_OPTIONS = SESSION_METRICS.map((value) => ({ value, label: metricLabel(value) }));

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
      <ChoiceChips options={METRIC_OPTIONS} selected={metric} onSelect={setMetric} />
      <TimeChart
        points={points}
        toAxis={(value) => display.axis(value, context.unit)}
        formatValue={(value) => display.text(value, context)}
        formatTime={timeText}
        emptyText={t('chart.empty')}
      />
      <RangeChips selected={range} onSelect={setRange} />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.lg,
  },
});
