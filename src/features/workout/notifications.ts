import { Bell } from 'lucide-react-native';
import { useSyncExternalStore } from 'react';
import { PermissionsAndroid } from 'react-native';

import { data } from '@/db/client';
import { getMeta, META_KEYS, setMeta } from '@/db/repositories/appMeta';
import { t } from '@/i18n';
import { areNotificationsEnabled } from '@modules/rest-timer';
import { onAppActive, showDialog } from '@/ui';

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
  showDialog({
    icon: Bell,
    title: t('notifications.askTitle'),
    message: t('notifications.askMessage'),
    actions: [
      {
        label: t('common.continue'),
        onPress: () =>
          void PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS),
      },
    ],
    dismissLabel: t('notifications.notNow'),
  });
}
