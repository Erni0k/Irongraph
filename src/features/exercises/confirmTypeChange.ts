import { ArrowLeftRight } from 'lucide-react-native';

import { t } from '@/i18n';
import { showDialog } from '@/ui';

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
    showDialog({
      icon: ArrowLeftRight,
      title: t('exercise.changeTypeTitle'),
      message: t('exercise.changeTypeMessage'),
      actions: [{ label: t('exercise.changeType'), onPress: () => resolve(true) }],
      onDismiss: () => resolve(false),
    });
  });
}
