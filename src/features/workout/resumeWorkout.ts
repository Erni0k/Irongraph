import { getShownRest } from '@modules/rest-timer';

import { connectWorkoutNotification } from './workoutNotification';
import { workoutActions } from './workoutStore';

/**
 * Picks up the workout in progress on app start, along with what the notification's buttons did
 * to the rest while the app was closed, and shows it in the notification.
 */
export function resumeWorkout() {
  workoutActions.resume();
  const shown = getShownRest();
  if (shown !== null) {
    workoutActions.moveRestEnd(shown);
  }
  connectWorkoutNotification();
}
