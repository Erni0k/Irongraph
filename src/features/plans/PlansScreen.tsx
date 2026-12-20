import { ClipboardList } from 'lucide-react-native';

import { t } from '@/i18n';
import { EmptyState, Screen } from '@/ui';

export function PlansScreen() {
  return (
    <Screen title={t('plans.title')}>
      <EmptyState
        icon={ClipboardList}
        title={t('plans.emptyTitle')}
        message={t('plans.emptyMessage')}
      />
    </Screen>
  );
}
