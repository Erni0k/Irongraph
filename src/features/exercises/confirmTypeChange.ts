import { Alert } from 'react-native';

import { t } from '@/i18n';

/**
 * Whether to go ahead with a type change. Yes at once for an unused exercise; when workouts
 * or plans already have its sets, asks first: those sets keep their values, but the new type
 * shows other fields.
 */
export function confirmTypeChange(inUse: boolean): Promise<boolean> {
  if (!inUse) {
    return Promise.resolve(true);
  }
  return new Promise((resolve) => {
    Alert.alert(
      t('exercise.changeTypeTitle'),
      t('exercise.changeTypeMessage'),
      [
        { text: t('common.cancel'), style: 'cancel', onPress: () => resolve(false) },
        { text: t('exercise.changeType'), onPress: () => resolve(true) },
      ],
      { cancelable: true, onDismiss: () => resolve(false) },
    );
  });
}
