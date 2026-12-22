import { usePreventRemove } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';

import { data } from '@/db/client';
import { planContent, workoutToPlanContent } from '@/db/repositories/contentMapping';
import { replacePlanContent, type PlanDetail } from '@/db/repositories/plans';
import type { WorkoutDetail } from '@/db/repositories/workouts';
import { t, tCount } from '@/i18n';
import { planChanges, type PlanChange } from '@/lib/planChanges';

const changeText = (change: PlanChange) =>
  'count' in change
    ? tCount(`planChange.${change.kind}`, change.count)
    : t(`planChange.${change.kind}`);

/**
 * Asks "Update plan?" when the summary of a workout that differed from its plan is left, by
 * any way out (SPEC §5). Dismissing the question stays on the summary.
 */
export function useUpdatePlanPrompt(workout: WorkoutDetail, plan: PlanDetail | null) {
  const [answered, setAnswered] = useState(false);
  const performed = workoutToPlanContent(workout.exercises);
  const changes = plan === null ? [] : planChanges(planContent(plan), performed);
  const outdated = changes.length > 0 ? plan : null;

  usePreventRemove(outdated !== null && !answered, ({ repeat }) => {
    if (outdated === null) {
      return;
    }
    const leave = () => {
      setAnswered(true);
      repeat();
    };
    const lines = [t('updatePlan.message', { name: outdated.name }), ...changes.map(changeText)];
    Alert.alert(
      t('updatePlan.title'),
      lines.join('\n'),
      [
        { text: t('updatePlan.keep'), style: 'cancel', onPress: leave },
        {
          text: t('updatePlan.update'),
          onPress: () => {
            replacePlanContent(data, outdated.id, performed);
            leave();
          },
        },
      ],
      { cancelable: true },
    );
  });
}
