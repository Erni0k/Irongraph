import type { TickResult } from './createWorkoutStore';
import { playSoundIfEnabled } from './playSoundIfEnabled';
import { workoutActions } from './workoutStore';

/** Ticks a set off with a click, both in the app and from the notification. */
export function tickSet(setId: string): TickResult | null {
  const result = workoutActions.completeSet(setId);
  if (result?.done) {
    playSoundIfEnabled('setDone');
  }
  return result;
}
