import { useRouter } from 'expo-router';
import { LayoutGrid, SlidersHorizontal } from 'lucide-react-native';

import { t } from '@/i18n';
import { EmptyState, IconButton, Screen } from '@/ui';

export function DashboardScreen() {
  const router = useRouter();

  return (
    <Screen
      title={t('dashboard.title')}
      actions={
        <IconButton
          icon={SlidersHorizontal}
          accessibilityLabel={t('dashboard.openSettings')}
          onPress={() => router.push('/settings')}
        />
      }
    >
      <EmptyState
        icon={LayoutGrid}
        title={t('dashboard.emptyTitle')}
        message={t('dashboard.emptyMessage')}
      />
    </Screen>
  );
}
