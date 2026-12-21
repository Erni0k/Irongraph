import { SlidersHorizontal } from 'lucide-react-native';

import { t } from '@/i18n';
import { BackButton, EmptyState, Screen } from '@/ui';

export function SettingsScreen() {
  return (
    <Screen title={t('settings.title')} leading={<BackButton />}>
      <EmptyState
        icon={SlidersHorizontal}
        title={t('settings.emptyTitle')}
        message={t('settings.emptyMessage')}
      />
    </Screen>
  );
}
