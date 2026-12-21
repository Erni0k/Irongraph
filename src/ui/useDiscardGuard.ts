import { usePreventRemove } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';

import { t } from '@/i18n';

/**
 * Asks "Discard changes?" before a screen with unsaved changes is left. Returns `release`,
 * which the save path calls right before navigating away, so saving never asks.
 */
export function useDiscardGuard(dirty: boolean, message: string): () => void {
  // Set once the changes are saved or discarded, so leaving is no longer blocked.
  const [released, setReleased] = useState(false);
  const allowLeaving = usePreventRemove(!released && dirty, ({ repeat }) => {
    Alert.alert(t('common.discardTitle'), message, [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('common.discard'),
        style: 'destructive',
        onPress: () => {
          setReleased(true);
          repeat();
        },
      },
    ]);
  });
  return () => {
    setReleased(true);
    allowLeaving();
  };
}
