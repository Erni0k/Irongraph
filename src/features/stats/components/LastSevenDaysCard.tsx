import { StyleSheet, View } from 'react-native';

import { t, tCount } from '@/i18n';
import { DAYS_PER_WEEK, type Day } from '@/lib/calendar';
import { setsPerMuscle, workoutsBetween, type MuscleWorkout } from '@/lib/muscleStats';
import { Card, Text } from '@/ui';
import { spacing } from '@/ui/theme';

import { BodyMap } from './BodyMap';

type LastSevenDaysCardProps = {
  workouts: readonly MuscleWorkout[];
  today: Day;
};

/** How often and what was trained in the last seven days, today included. */
export function LastSevenDaysCard({ workouts, today }: LastSevenDaysCardProps) {
  const recent = workoutsBetween(workouts, today - DAYS_PER_WEEK + 1, today);
  return (
    <Card style={styles.card}>
      <Text variant="headline">{t('stats.last7Days')}</Text>
      <View style={styles.count} accessible>
        <Text variant="metric">{recent.length}</Text>
        <Text variant="metricUnit" tone="secondary">
          {tCount('stats.workoutUnit', recent.length)}
        </Text>
      </View>
      <BodyMap sets={setsPerMuscle(recent)} />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
  count: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing.xs,
  },
});
