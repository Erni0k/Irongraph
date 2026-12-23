import { useLocalSearchParams, useRouter } from 'expo-router';

import type { FinishedWorkoutDetail } from '@/db/repositories/workouts';
import { BackupFailedNotice } from '@/features/backup/components/BackupFailedNotice';
import { usePlanDetail } from '@/features/plans/usePlans';
import { useSetting } from '@/features/settings/useSettings';
import { t } from '@/i18n';
import { Button, Screen, Text } from '@/ui';

import { WorkoutNotFound } from './components/WorkoutNotFound';
import { WorkoutResults } from './components/WorkoutResults';
import { useUpdatePlanPrompt } from './useUpdatePlanPrompt';
import { useFinishedWorkout } from './useWorkoutReads';

/** What a workout came to, shown once after Finish; leaving it may ask "Update plan?". */
export function WorkoutSummaryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const workout = useFinishedWorkout(id);
  if (workout === null) {
    return <WorkoutNotFound />;
  }
  return <WorkoutSummary workout={workout} />;
}

function WorkoutSummary({ workout }: { workout: FinishedWorkoutDetail }) {
  const router = useRouter();
  const [unit] = useSetting('weightUnit');
  const plan = usePlanDetail(workout.planId);
  useUpdatePlanPrompt(workout, plan);

  return (
    <Screen title={t('summary.title')}>
      <Text variant="title" tone="secondary">
        {workout.name}
      </Text>
      <WorkoutResults workout={workout} unit={unit} />
      <BackupFailedNotice />
      <Button label={t('common.done')} variant="solid" onPress={() => router.dismissAll()} />
    </Screen>
  );
}
