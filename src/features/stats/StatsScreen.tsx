import { ChartColumn } from 'lucide-react-native';

import { t } from '@/i18n';
import { EmptyState, Screen } from '@/ui';

export function StatsScreen() {
  return (
    <Screen title={t('stats.title')}>
      <EmptyState
        icon={ChartColumn}
        title={t('stats.emptyTitle')}
        message={t('stats.emptyMessage')}
      />
    </Screen>
  );
}
