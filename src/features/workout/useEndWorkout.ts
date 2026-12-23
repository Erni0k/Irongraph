import { useRouter } from 'expo-router';
import { Alert } from 'react-native';

import { backUpWhenIdle } from '@/features/backup/backups';
import { t, tCount } from '@/i18n';
import { openSetCount, type OpenSets } from '@/lib/finishWorkout';

import { confirmDiscardWorkout } from './confirmations';
import { workoutActions, workoutStore } from './workoutStore';

/** The two ways out of the live workout: finish, asking about open sets, and discard. */
export function useEndWorkout() {
  const router = useRouter();

  const finishWith = (openSets: OpenSets) => {
    const id = workoutActions.finish(openSets);
    if (id === null) {
      Alert.alert(t('workout.nothingDoneTitle'), t('workout.nothingDoneMessage'));
    } else {
      router.replace({ pathname: '/workout/summary/[id]', params: { id } });
      backUpWhenIdle();
    }
  };

  const finish = () => {
    const { workout } = workoutStore.getState();
    if (workout === null) {
      return;
    }
    const open = openSetCount(workout.exercises);
    if (open === 0) {
      finishWith('remove');
      return;
    }
    Alert.alert(tCount('workout.openSetsTitle', open), t('workout.openSetsMessage'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('workout.openSetsRemove'),
        style: 'destructive',
        onPress: () => finishWith('remove'),
      },
      { text: t('workout.openSetsComplete'), onPress: () => finishWith('complete') },
    ]);
  };

  const discard = () => {
    const { workout } = workoutStore.getState();
    if (workout !== null) {
      confirmDiscardWorkout(workout.name, () => {
        workoutActions.discard();
        router.back();
      });
    }
  };

  return { finish, discard };
}
