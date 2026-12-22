import { createURL } from 'expo-linking';
import { useEffect } from 'react';

import { useSetting } from '@/features/settings/useSettings';
import { t } from '@/i18n';
import { REST_EXTENSION_SECONDS } from '@/lib/restTimer';
import { addRestEndListener, clearWorkoutTimer, showWorkoutTimer } from '@modules/rest-timer';

import { useNotificationsEnabled } from './notifications';
import { useWorkoutState, workoutActions } from './workoutStore';

/**
 * Keeps the notification and the end-of-rest alarm in step with the live workout, and takes over
 * what the notification's buttons do. Both outlive the app: unmounting leaves them running.
 */
export function useWorkoutNotification() {
  // Only what the notification shows: the workout itself changes with every number typed.
  const name = useWorkoutState(({ workout }) => workout?.name);
  const startedAt = useWorkoutState(({ workout }) => workout?.startedAt);
  const rest = useWorkoutState((state) => state.rest);
  const [restEndSound] = useSetting('restEndSound');
  const notificationsEnabled = useNotificationsEnabled();

  useEffect(() => {
    const subscription = addRestEndListener(workoutActions.moveRestEnd);
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (name === undefined || startedAt === undefined) {
      clearWorkoutTimer();
      return;
    }
    showWorkoutTimer({
      name,
      startedAt,
      rest: rest && { startedAt: rest.startedAt, endsAt: rest.endsAt },
      restEndSound,
      extensionSeconds: REST_EXTENSION_SECONDS,
      url: createURL('/workout'),
      labels: {
        channel: t('notifications.channel'),
        inProgress: t('workout.inProgress'),
        rest: t('rest.label'),
        restOver: t('rest.over'),
        extend: t('rest.extend', { seconds: REST_EXTENSION_SECONDS }),
        skip: t('rest.skip'),
      },
    });
    // Shown again once notifications are allowed: the system dropped the earlier ones.
  }, [name, startedAt, rest, restEndSound, notificationsEnabled]);
}
