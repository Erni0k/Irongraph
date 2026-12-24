import { usePreventRemove } from 'expo-router';
import { PencilOff } from 'lucide-react-native';
import { useState } from 'react';

import { t } from '@/i18n';

import { showDialog } from './dialogs';

/**
 * Asks "Discard changes?" before a screen with unsaved changes is left. Returns `release`,
 * which the save path calls right before navigating away, so saving never asks.
 */
export function useDiscardGuard(dirty: boolean, message: string): () => void {
  // Set once the changes are saved or discarded, so leaving is no longer blocked.
  const [released, setReleased] = useState(false);
  const allowLeaving = usePreventRemove(!released && dirty, ({ repeat }) => {
    showDialog({
      icon: PencilOff,
      title: t('common.discardTitle'),
      message,
      destructive: true,
      dismissLabel: t('common.keepEditing'),
      actions: [
        {
          label: t('common.discard'),
          onPress: () => {
            setReleased(true);
            repeat();
          },
        },
      ],
    });
  });
  return () => {
    setReleased(true);
    allowLeaving();
  };
}
