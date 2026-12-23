import { StyleSheet } from 'react-native';

import { t, tCount } from '@/i18n';
import type { Day } from '@/lib/calendar';
import { setsPerMuscle, type MuscleWorkout } from '@/lib/muscleStats';
import { workoutsInLastWeek } from '@/lib/workoutPeriods';
import { Card, MetricValue, Text } from '@/ui';
import { spacing } from '@/ui/theme';

import { BodyMap } from './BodyMap';

type LastSevenDaysCardProps = {
  workouts: readonly MuscleWorkout[];
  today: Day;
};

/** How often and what was trained in the last seven days, today included. */
export function LastSevenDaysCard({ workouts, today }: LastSevenDaysCardProps) {
  const recent = workoutsInLastWeek(workouts, today);
  return (
    <Card style={styles.card}>
      <Text variant="headline">{t('stats.last7Days')}</Text>
      <MetricValue
        value={String(recent.length)}
        unit={tCount('stats.workoutUnit', recent.length)}
      />
      <BodyMap sets={setsPerMuscle(recent)} />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
});
