import { Alert } from 'react-native';

import { t, tCount } from '@/i18n';

/** Asks before the workout in progress is deleted for good. */
export function confirmDiscardWorkout(name: string, onDiscard: () => void) {
  Alert.alert(t('workout.discardTitle'), t('workout.discardMessage', { name }), [
    { text: t('common.cancel'), style: 'cancel' },
    { text: t('common.discard'), style: 'destructive', onPress: onDiscard },
  ]);
}

/** Runs `onConfirm`, asking first when it would throw away sets that were already done. */
export function confirmLosingSets(doneSets: number, onConfirm: () => void) {
  if (doneSets === 0) {
    onConfirm();
    return;
  }
  Alert.alert(t('workout.loseSetsTitle'), tCount('workout.loseSetsMessage', doneSets), [
    { text: t('common.cancel'), style: 'cancel' },
    { text: t('common.continue'), style: 'destructive', onPress: onConfirm },
  ]);
}
