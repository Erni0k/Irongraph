import { useState } from 'react';
import { StyleSheet } from 'react-native';

import type { BodyWeightEntry } from '@/db/repositories/bodyWeight';
import { t } from '@/i18n';
import { momentText } from '@/i18n/dates';
import { bodyWeightSeries } from '@/lib/bodyWeight';
import { rangeStart, type TimeRange } from '@/lib/timeRange';
import { weightFromKg, type WeightUnit } from '@/lib/units';
import { Card, RangeChips, TimeChart, useToday } from '@/ui';
import { spacing } from '@/ui/theme';

import { bodyWeightText } from '../format';

type BodyWeightChartCardProps = {
  /** Newest first. */
  entries: readonly BodyWeightEntry[];
  unit: WeightUnit;
};

/** Body weight over time, with a choice of range. */
export function BodyWeightChartCard({ entries, unit }: BodyWeightChartCardProps) {
  const [range, setRange] = useState<TimeRange>('quarter');
  const today = useToday();
  return (
    <Card style={styles.card}>
      <TimeChart
        points={bodyWeightSeries(entries, rangeStart(range, today))}
        toAxis={(kg) => weightFromKg(kg, unit)}
        formatValue={(kg) => bodyWeightText(kg, unit)}
        formatTime={momentText}
        emptyText={t('bodyWeight.noneInRange')}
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
