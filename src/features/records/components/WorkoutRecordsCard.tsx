import { StyleSheet, View } from 'react-native';

import type { FinishedWorkoutDetail } from '@/db/repositories/workouts';
import { t } from '@/i18n';
import { fieldContext } from '@/lib/setFields';
import type { WeightUnit } from '@/lib/units';
import { Card, GlowDot, Text } from '@/ui';
import { spacing } from '@/ui/theme';

import { newRecordTexts } from '../format';
import { useWorkoutRecords } from '../useRecords';
import { RecordRow } from './RecordRow';

type WorkoutRecordsCardProps = {
  workout: FinishedWorkoutDetail;
  unit: WeightUnit;
};

/** The records a finished workout broke, by exercise; nothing when there are none. */
export function WorkoutRecordsCard({ workout, unit }: WorkoutRecordsCardProps) {
  const broken = useWorkoutRecords(workout);
  if (broken.length === 0) {
    return null;
  }
  return (
    <Card style={styles.card}>
      <View style={styles.title}>
        <GlowDot tone="accent" glow />
        <Text variant="headline">{t('records.newInWorkout')}</Text>
      </View>
      {broken.map(({ exercise, records }) => (
        <View key={exercise.id} style={styles.exercise}>
          <Text variant="callout">{exercise.name}</Text>
          {records.map((record) => {
            const texts = newRecordTexts(record, fieldContext(exercise.type, unit));
            return <RecordRow key={texts.label} tone="accent" {...texts} />;
          })}
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.lg,
  },
  title: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  exercise: {
    gap: spacing.xs,
  },
});
