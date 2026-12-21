import { t } from '@/i18n';
import { NotFoundScreen } from '@/ui';

/** Shown when a route names an exercise that no longer exists, e.g. right after deleting it. */
export function ExerciseNotFound() {
  return (
    <NotFoundScreen title={t('exercise.notFoundTitle')} message={t('common.notFoundMessage')} />
  );
}
