import { BellOff } from 'lucide-react-native';
import { Linking } from 'react-native';

import { t } from '@/i18n';
import { Notice } from '@/ui';

import { useNotificationsEnabled } from '../notifications';

/** A quiet line while notifications are off; a tap opens the app's system settings. */
export function NotificationsOffNotice() {
  if (useNotificationsEnabled()) {
    return null;
  }
  return (
    <Notice
      icon={BellOff}
      message={t('notifications.off')}
      onPress={() => void Linking.openSettings()}
    />
  );
}
