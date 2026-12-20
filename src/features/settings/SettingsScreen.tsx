import { useRouter } from 'expo-router';
import { ChevronLeft, SlidersHorizontal } from 'lucide-react-native';

import { t } from '@/i18n';
import { EmptyState, IconButton, Screen } from '@/ui';

export function SettingsScreen() {
  const router = useRouter();

  return (
    <Screen
      title={t('settings.title')}
      leading={
        <IconButton
          icon={ChevronLeft}
          accessibilityLabel={t('common.back')}
          onPress={router.back}
        />
      }
    >
      <EmptyState
        icon={SlidersHorizontal}
        title={t('settings.emptyTitle')}
        message={t('settings.emptyMessage')}
      />
    </Screen>
  );
}
