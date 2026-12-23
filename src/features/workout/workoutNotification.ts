import { createURL } from 'expo-linking';

import { data } from '@/db/client';
import { onTablesChange } from '@/db/onTablesChange';
import { getSettings } from '@/db/repositories/settings';
import { animationUri } from '@/features/exerciseMedia/animationFiles';
import { t } from '@/i18n';
import { REST_STEP_SECONDS } from '@/lib/restTimer';
import { onAppActive } from '@/ui';
import {
  addRestEndListener,
  addSetCompleteListener,
  clearWorkoutTimer,
  showWorkoutTimer,
  type WorkoutTimer,
} from '@modules/rest-timer';

import type { WorkoutState } from './createWorkoutStore';
import { CONTENT_TABLES, notificationContent } from './notificationContent';
import { tickSet } from './tickSet';
import { workoutActions, workoutStore } from './workoutStore';

function timerOf({ workout, rest }: WorkoutState): WorkoutTimer | null {
  if (workout === null) {
    return null;
  }
  const { libraryId, ...content } = notificationContent(data.db, workout);
  const seconds = REST_STEP_SECONDS;
  return {
    ...content,
    picture: animationUri(libraryId),
    startedAt: workout.startedAt,
    rest: rest && { startedAt: rest.startedAt, endsAt: rest.endsAt },
    restEndSound: getSettings(data.db).restEndSound,
    restStepSeconds: seconds,
    url: createURL('/workout'),
    labels: {
      channel: t('notifications.channel'),
      complete: t('notifications.completeSet'),
      shorten: t('rest.shorten', { seconds }),
      extend: t('rest.extend', { seconds }),
      skip: t('rest.skip'),
    },
  };
}

/** What was shown last, as JSON; empty to show it again whatever it is. */
let shown = '';

/**
 * Brings the notification and the end-of-rest alarm in step with the workout. The workout
 * changes with every number typed: that costs the few reads of `timerOf`, but only a change to
 * what is shown costs a write to disk and a call to the system.
 */
function update(): void {
  const timer = timerOf(workoutStore.getState());
  const next = JSON.stringify(timer);
  if (next === shown) {
    return;
  }
  shown = next;
  if (timer === null) {
    clearWorkoutTimer();
  } else {
    showWorkoutTimer(timer);
  }
}

/** Shows it even if nothing changed, as the system drops it while notifications are off. */
function refresh(): void {
  shown = '';
  update();
}

let connected = false;

/**
 * Shows the live workout in the notification, keeps the two in step from now on, and does what
 * the notification's buttons say. Not tied to a component: with the app swiped away the
 * notification keeps the process and its JavaScript running, but no screen. Opening the app
 * again then calls this once more in the same process.
 */
export function connectWorkoutNotification(): void {
  if (!connected) {
    connected = true;
    addRestEndListener(workoutActions.moveRestEnd);
    addSetCompleteListener(tickSet);
    workoutStore.subscribe(update);
    onTablesChange(CONTENT_TABLES, update);
    onAppActive(refresh);
  }
  refresh();
}
