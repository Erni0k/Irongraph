import { SearchX } from 'lucide-react-native';

import { t } from '@/i18n';
import { BackButton, EmptyState, Screen } from '@/ui';

/** Shown when a route names an exercise that no longer exists, e.g. right after deleting it. */
export function ExerciseNotFound() {
  return (
    <Screen title="" leading={<BackButton />}>
      <EmptyState
        icon={SearchX}
        title={t('exercise.notFoundTitle')}
        message={t('exercise.notFoundMessage')}
      />
    </Screen>
  );
}
