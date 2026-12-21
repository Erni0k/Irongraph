import { SearchX } from 'lucide-react-native';

import { t } from '@/i18n';
import { Button, EmptyState } from '@/ui';

/** Empty list after searching or filtering, with a way back to everything. */
export function NoMatchState({ onClearFilters }: { onClearFilters: () => void }) {
  return (
    <EmptyState
      icon={SearchX}
      title={t('exercises.noResultsTitle')}
      message={t('exercises.noResultsMessage')}
      action={<Button label={t('exercises.clearFilters')} onPress={onClearFilters} />}
    />
  );
}
