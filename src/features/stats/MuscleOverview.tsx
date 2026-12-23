import { ChartColumn } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { t } from '@/i18n';
import { PlaceholderCard, useToday } from '@/ui';
import { spacing } from '@/ui/theme';

import { LastSevenDaysCard } from './components/LastSevenDaysCard';
import { MonthlyDistributionCard } from './components/MonthlyDistributionCard';
import { MuscleSetsCard } from './components/MuscleSetsCard';
import { WeeklyDistributionCard } from './components/WeeklyDistributionCard';
import { useMuscleWorkouts } from './useMuscleWorkouts';

/** What was trained, muscle by muscle (SPEC §9). */
export function MuscleOverview() {
  const workouts = useMuscleWorkouts();
  const today = useToday();
  const oldest = workouts[0];
  if (oldest === undefined) {
    return (
      <PlaceholderCard
        icon={ChartColumn}
        title={t('stats.emptyTitle')}
        message={t('stats.emptyMessage')}
      />
    );
  }
  // The first workout can only be later than today if the phone's clock was changed.
  const firstDay = Math.min(oldest.day, today);
  return (
    <View style={styles.cards}>
      <LastSevenDaysCard workouts={workouts} today={today} />
      <MuscleSetsCard workouts={workouts} firstDay={firstDay} today={today} />
      <MonthlyDistributionCard workouts={workouts} today={today} />
      <WeeklyDistributionCard workouts={workouts} firstDay={firstDay} today={today} />
    </View>
  );
}

const styles = StyleSheet.create({
  cards: {
    gap: spacing.lg,
  },
});
