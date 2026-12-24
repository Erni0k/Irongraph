import { ListX, Trash2 } from 'lucide-react-native';

import { t, tCount } from '@/i18n';
import { showDialog } from '@/ui';

/** Asks before the workout in progress is deleted for good. */
export function confirmDiscardWorkout(name: string, onDiscard: () => void) {
  showDialog({
    icon: Trash2,
    title: t('workout.discardTitle'),
    message: t('workout.discardMessage', { name }),
    destructive: true,
    dismissLabel: t('workout.keep'),
    actions: [{ label: t('workout.discard'), onPress: onDiscard }],
  });
}

/** Runs `onConfirm`, asking first when it would throw away sets that were already done. */
export function confirmLosingSets(doneSets: number, onConfirm: () => void) {
  if (doneSets === 0) {
    onConfirm();
    return;
  }
  showDialog({
    icon: ListX,
    title: t('workout.loseSetsTitle'),
    message: tCount('workout.loseSetsMessage', doneSets),
    destructive: true,
    actions: [{ label: t('common.continue'), onPress: onConfirm }],
  });
}
