import { useRouter } from 'expo-router';
import { Alert } from 'react-native';

import { t } from '@/i18n';

import { confirmDiscardWorkout } from './confirmations';
import { askForNotificationsOnce } from './notifications';
import { workoutActions, workoutStore } from './workoutStore';

/**
 * Starts a workout and opens it. While another one is in progress, asks whether to return to
 * it or to discard it first. The first workout also asks to show notifications.
 */
export function useStartWorkout() {
  const router = useRouter();
  const open = () => router.push('/workout');

  return (input: { name: string; planId: string | null }) => {
    const start = () => {
      workoutActions.start(input);
      open();
      askForNotificationsOnce();
    };
    const { workout } = workoutStore.getState();
    if (workout === null) {
      start();
      return;
    }
    const { name } = workout;
    Alert.alert(t('workout.activeTitle'), t('workout.activeMessage', { name }), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('common.discard'),
        style: 'destructive',
        onPress: () =>
          confirmDiscardWorkout(name, () => {
            workoutActions.discard();
            start();
          }),
      },
      { text: t('workout.resume'), onPress: open },
    ]);
  };
}
