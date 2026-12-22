import { StyleSheet } from 'react-native';

import { t } from '@/i18n';
import type { ExerciseRecords } from '@/lib/exerciseStats';
import type { FieldContext } from '@/lib/setFields';
import { Card, Text } from '@/ui';
import { spacing } from '@/ui/theme';

import { METRIC_DISPLAY, metricLabel } from '../format';
import { RecordRow } from './RecordRow';

const SHOWN = [
  'heaviest_weight',
  'e1rm',
  'set_volume',
  'session_volume',
  'most_reps',
] as const satisfies readonly (keyof ExerciseRecords)[];

type ExerciseRecordsCardProps = {
  records: ExerciseRecords;
  context: FieldContext;
};

/** The all-time records of an exercise, without those it has no value for. */
export function ExerciseRecordsCard({ records, context }: ExerciseRecordsCardProps) {
  return (
    <Card style={styles.card}>
      <Text variant="headline">{t('records.title')}</Text>
      {SHOWN.map((metric) => {
        const value = records[metric];
        return value === null ? null : (
          <RecordRow
            key={metric}
            label={metricLabel(metric)}
            value={METRIC_DISPLAY[metric].text(value, context)}
          />
        );
      })}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
});
