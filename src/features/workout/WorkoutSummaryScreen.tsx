import { useLocalSearchParams, useRouter } from 'expo-router';
import { Trophy } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import type { WorkoutDetail } from '@/db/repositories/workouts';
import { usePlanDetail } from '@/features/plans/usePlans';
import { useSetting } from '@/features/settings/useSettings';
import { volumeText } from '@/features/sets/format';
import { t } from '@/i18n';
import { elapsedSecondsSince, formatElapsed } from '@/lib/duration';
import { workoutTotals } from '@/lib/workoutStats';
import { Button, NotFoundScreen, PlaceholderCard, Screen, Text, Tile, TileGrid } from '@/ui';

import { useUpdatePlanPrompt } from './useUpdatePlanPrompt';
import { useWorkoutDetail } from './useWorkoutReads';

/** What a workout came to, shown once after Finish; leaving it may ask "Update plan?". */
export function WorkoutSummaryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const workout = useWorkoutDetail(id);
  if (workout === null) {
    return (
      <NotFoundScreen title={t('summary.notFoundTitle')} message={t('common.notFoundMessage')} />
    );
  }
  return <WorkoutSummary workout={workout} />;
}

function WorkoutSummary({ workout }: { workout: WorkoutDetail }) {
  const router = useRouter();
  const [unit] = useSetting('weightUnit');
  const plan = usePlanDetail(workout.planId);
  useUpdatePlanPrompt(workout, plan);

  const totals = workoutTotals(
    workout.exercises.map(({ exercise, sets }) => ({ type: exercise.type, sets })),
  );
  const duration = elapsedSecondsSince(workout.startedAt, workout.endedAt ?? workout.startedAt);

  return (
    <Screen title={t('summary.title')}>
      <Text variant="title" tone="secondary">
        {workout.name}
      </Text>
      <TileGrid>
        {(gridWidth) => (
          <>
            <Tile size="small" gridWidth={gridWidth}>
              <Metric label={t('summary.duration')} value={formatElapsed(duration)} />
            </Tile>
            <Tile size="small" gridWidth={gridWidth}>
              <Metric label={t('summary.sets')} value={String(totals.workingSets)} />
            </Tile>
            <Tile size="wide" gridWidth={gridWidth}>
              <Metric label={t('summary.volume')} value={volumeText(totals.volumeKg, unit)} />
            </Tile>
          </>
        )}
      </TileGrid>
      <PlaceholderCard
        icon={Trophy}
        title={t('summary.recordsTitle')}
        message={t('summary.recordsMessage')}
      />
      <Button label={t('common.done')} variant="solid" onPress={() => router.dismissAll()} />
    </Screen>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.metric}>
      <Text variant="caption" tone="secondary">
        {label}
      </Text>
      <Text variant="metric" numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  metric: {
    flex: 1,
    justifyContent: 'space-between',
  },
});
