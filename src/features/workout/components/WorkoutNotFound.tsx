import { t } from '@/i18n';
import { NotFoundScreen } from '@/ui';

/** Shown when a route names a workout that no longer exists, e.g. right after deleting it. */
export function WorkoutNotFound() {
  return (
    <NotFoundScreen title={t('workout.notFoundTitle')} message={t('common.notFoundMessage')} />
  );
}
