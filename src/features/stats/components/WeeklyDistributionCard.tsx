import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { t } from '@/i18n';
import { weekText } from '@/i18n/dates';
import { weekOf, type Day, type Week } from '@/lib/calendar';
import { mostSets, setsPerMuscle, type MuscleWorkout } from '@/lib/muscleStats';
import { workoutsInWeek } from '@/lib/workoutPeriods';
import { Card, PeriodHeader, Text } from '@/ui';
import { spacing } from '@/ui/theme';

import { BodyMap, BodyMapLegend } from './BodyMap';

type WeeklyDistributionCardProps = {
  workouts: readonly MuscleWorkout[];
  /** The day of the first workout, in the earliest week to go back to. */
  firstDay: Day;
  today: Day;
};

/** The sets of one week as a heat map of the body, from the first workout to this week. */
export function WeeklyDistributionCard({ workouts, firstDay, today }: WeeklyDistributionCardProps) {
  // Null follows the current week, also when a new one starts.
  const [chosen, setChosen] = useState<Week | null>(null);
  const lastWeek = weekOf(today);
  const firstWeek = weekOf(firstDay);
  const week = Math.min(Math.max(chosen ?? lastWeek, firstWeek), lastWeek);
  const sets = setsPerMuscle(workoutsInWeek(workouts, week));

  return (
    <Card style={styles.card}>
      <View>
        <Text variant="headline">{t('stats.distribution')}</Text>
        <Text variant="caption" tone="secondary">
          {t('stats.setsByWeek')}
        </Text>
      </View>
      <PeriodHeader
        label={weekText(week)}
        previousLabel={t('stats.previousWeek')}
        nextLabel={t('stats.nextWeek')}
        hasPrevious={week > firstWeek}
        hasNext={week < lastWeek}
        onStep={(direction) => setChosen(week + direction === lastWeek ? null : week + direction)}
      />
      <BodyMap sets={sets} />
      {mostSets(sets) > 0 ? (
        <BodyMapLegend sets={sets} />
      ) : (
        <Text variant="caption" tone="secondary" style={styles.noSets}>
          {t('stats.noSetsInWeek')}
        </Text>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
  noSets: {
    textAlign: 'center',
  },
});
