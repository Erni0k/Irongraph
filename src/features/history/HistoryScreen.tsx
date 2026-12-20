import { CalendarDays } from 'lucide-react-native';

import { t } from '@/i18n';
import { EmptyState, Screen } from '@/ui';

export function HistoryScreen() {
  return (
    <Screen title={t('history.title')}>
      <EmptyState
        icon={CalendarDays}
        title={t('history.emptyTitle')}
        message={t('history.emptyMessage')}
      />
    </Screen>
  );
}
