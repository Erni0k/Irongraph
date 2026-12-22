import { StyleSheet } from 'react-native';

import { weightText } from '@/features/sets/format';
import { t, tCount } from '@/i18n';
import type { FieldContext } from '@/lib/setFields';
import { Card, Text } from '@/ui';
import { spacing } from '@/ui/theme';

import { RecordRow } from './RecordRow';

type RepRecordsCardProps = {
  /** See `repRecords`. */
  records: readonly (number | null)[];
  context: FieldContext;
};

/** The heaviest weight for each number of reps done so far. */
export function RepRecordsCard({ records, context }: RepRecordsCardProps) {
  return (
    <Card style={styles.card}>
      <Text variant="headline">{t('records.repRecords')}</Text>
      <Text variant="caption" tone="secondary">
        {t('records.repRecordsHint')}
      </Text>
      {records.map((weightKg, index) =>
        weightKg === null ? null : (
          <RecordRow
            key={index}
            label={tCount('set.reps', index + 1)}
            value={weightText(weightKg, context)}
          />
        ),
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
});
