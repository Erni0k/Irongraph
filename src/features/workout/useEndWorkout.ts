import { useRouter } from 'expo-router';
import { CircleCheck, ListChecks } from 'lucide-react-native';

import { backUpWhenIdle } from '@/features/backup/backups';
import { t, tCount } from '@/i18n';
import { openSetCounts, type OpenSets } from '@/lib/finishWorkout';
import { showDialog } from '@/ui';

import { confirmDiscardWorkout } from './confirmations';
import { playSoundIfEnabled } from './playSoundIfEnabled';
import { workoutActions, workoutStore } from './workoutStore';

/** The two ways out of the live workout: finish, asking about open sets, and discard. */
export function useEndWorkout() {
  const router = useRouter();

  const finishWith = (openSets: OpenSets) => {
    const id = workoutActions.finish(openSets);
    if (id === null) {
      showDialog({
        icon: CircleCheck,
        title: t('workout.nothingDoneTitle'),
        message: t('workout.nothingDoneMessage'),
      });
    } else {
      playSoundIfEnabled('workoutDone');
      router.replace({ pathname: '/workout/summary/[id]', params: { id } });
      backUpWhenIdle();
    }
  };

  const finish = () => {
    const { workout } = workoutStore.getState();
    if (workout === null) {
      return;
    }
    const { working, warmup } = openSetCounts(workout.exercises);
    if (working + warmup === 0) {
      finishWith('remove');
      return;
    }
    showDialog({
      icon: ListChecks,
      title:
        working > 0
          ? tCount('workout.openSetsTitle', working)
          : tCount('workout.openWarmupsTitle', warmup),
      message: t('workout.openSetsMessage'),
      actions: [
        { label: t('workout.openSetsComplete'), onPress: () => finishWith('complete') },
        { label: t('workout.openSetsRemove'), onPress: () => finishWith('remove') },
      ],
    });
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
