import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useEffect } from 'react';

import { useSetting } from '@/features/settings/useSettings';
import { onAppActive } from '@/ui';

import { useWorkoutState } from './workoutStore';

/** Keeps the screen on during a workout, on whichever screen of the app, if the user wants it. */
export function WorkoutKeepAwake() {
  const running = useWorkoutState((state) => state.workout !== null);
  const [keepScreenAwake] = useSetting('keepScreenAwake');
  return running && keepScreenAwake ? <KeepAwake /> : null;
}

const KEEP_AWAKE_TAG = 'workout';

/** Every call fails while the app has no window, and then there is nothing to keep awake. */
const ignoreMissingWindow = () => {};

const release = () => void deactivateKeepAwake(KEEP_AWAKE_TAG).catch(ignoreMissingWindow);

/**
 * `useKeepAwake` stops working once the window was closed while the workout notification kept
 * the process alive. The release fails then, so Expo believes the next window is awake already:
 * releasing the same tag first clears that. And the next window may come up only after this
 * mounts, so it is kept awake again whenever the app becomes active.
 */
function KeepAwake() {
  useEffect(() => {
    const keepAwake = () => {
      release();
      void activateKeepAwakeAsync(KEEP_AWAKE_TAG).catch(ignoreMissingWindow);
    };
    keepAwake();
    const unsubscribe = onAppActive(keepAwake);
    return () => {
      unsubscribe();
      release();
    };
  }, []);
  return null;
}
