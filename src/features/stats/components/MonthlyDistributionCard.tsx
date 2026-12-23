import { StyleSheet, View } from 'react-native';

import { t } from '@/i18n';
import { monthText } from '@/i18n/dates';
import { muscleGroupLabel } from '@/i18n/labels';
import { monthOf, type Day } from '@/lib/calendar';
import { MUSCLE_GROUPS } from '@/lib/muscleGroups';
import { setsPerMuscleGroup, type MuscleWorkout } from '@/lib/muscleStats';
import { workoutsInMonth } from '@/lib/workoutPeriods';
import { Card, RadarChart, Text } from '@/ui';
import { spacing } from '@/ui/theme';

import { setsNumber } from '../format';

type MonthlyDistributionCardProps = {
  workouts: readonly MuscleWorkout[];
  today: Day;
};

/** How the sets of this month spread over the body, against the month before. */
export function MonthlyDistributionCard({ workouts, today }: MonthlyDistributionCardProps) {
  const month = monthOf(today);
  const current = setsPerMuscleGroup(workoutsInMonth(workouts, month));
  const previous = setsPerMuscleGroup(workoutsInMonth(workouts, month - 1));
  const axes = MUSCLE_GROUPS.map((group) => ({
    label: muscleGroupLabel(group),
    value: current[group],
    baseline: previous[group],
  }));
  const hasSets = axes.some(({ value, baseline }) => value + baseline > 0);
  return (
    <Card style={styles.card}>
      <View>
        <Text variant="headline">{t('stats.distribution')}</Text>
        <Text variant="caption" tone="secondary">
          {t(hasSets ? 'stats.setsByMonth' : 'stats.noSetsInMonths')}
        </Text>
      </View>
      {hasSets ? (
        <RadarChart
          axes={axes}
          valueLabel={monthText(month)}
          baselineLabel={monthText(month - 1)}
          formatValue={setsNumber}
        />
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
});
