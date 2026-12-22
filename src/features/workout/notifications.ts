import { useSyncExternalStore } from 'react';
import { Alert, PermissionsAndroid } from 'react-native';

import { data } from '@/db/client';
import { getMeta, META_KEYS, setMeta } from '@/db/repositories/appMeta';
import { t } from '@/i18n';
import { areNotificationsEnabled } from '@modules/rest-timer';
import { onAppActive } from '@/ui/onAppActive';

/**
 * Whether the system lets the app show notifications, live: the permission dialog and the system
 * settings both pause the app, so it returns as active.
 */
export const useNotificationsEnabled = () =>
  useSyncExternalStore(onAppActive, areNotificationsEnabled);

/** Explains what notifications are for and asks for them, the first time only. */
export function askForNotificationsOnce() {
  if (areNotificationsEnabled() || getMeta(data.db, META_KEYS.notificationsAsked) !== null) {
    return;
  }
  setMeta(data.db, META_KEYS.notificationsAsked, 'true');
  Alert.alert(t('notifications.askTitle'), t('notifications.askMessage'), [
    { text: t('notifications.notNow'), style: 'cancel' },
    {
      text: t('common.continue'),
      onPress: () =>
        void PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS),
    },
  ]);
}
