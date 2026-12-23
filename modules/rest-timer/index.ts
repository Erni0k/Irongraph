import { requireNativeModule, type NativeModule } from 'expo';

/** Told apart from other rests by its start. Both in UTC ms. */
export type Rest = { startedAt: number; endsAt: number };

/** What the workout notification shows. `WorkoutTimer.kt` reads the same fields. */
export type WorkoutTimer = {
  /** The exercise to do now, or the workout when no set is left. */
  title: string;
  /** Its next set, or how the workout stands. */
  text: string;
  /** Shown in place of `text` during a rest. */
  restText: string;
  /** File URI of a picture of the exercise, or null for none. */
  picture: string | null;
  /** The set that the "complete" button ticks off, or null for no such button. */
  setId: string | null;
  /** UTC ms. */
  startedAt: number;
  rest: Rest | null;
  restEndSound: boolean;
  /** How far one tap moves the end of the rest. */
  restStepSeconds: number;
  /** Deep link the notification opens. */
  url: string;
  labels: {
    /** Name of the notification category in the system settings. */
    channel: string;
    complete: string;
    shorten: string;
    extend: string;
    skip: string;
  };
};

type RestTimerEvents = {
  onRestEndChange: (rest: Rest) => void;
  onSetComplete: (event: { setId: string }) => void;
};

declare class RestTimerModule extends NativeModule<RestTimerEvents> {
  show(json: string): void;
  clear(): void;
  getRest(): Rest | null;
  areNotificationsEnabled(): boolean;
}

const native = requireNativeModule<RestTimerModule>('RestTimer');

/**
 * Shows the workout in a lasting notification, or updates it, and sets the alarm that vibrates
 * at the end of the rest, with the phone locked and the app closed too.
 */
export const showWorkoutTimer = (timer: WorkoutTimer) => native.show(JSON.stringify(timer));

/** Removes the notification and the alarm. */
export const clearWorkoutTimer = () => native.clear();

/** The rest last shown, with any change made from the notification while the app was closed. */
export const getShownRest = () => native.getRest();

/** Calls `listener` when a notification button moved the end of the rest; skipping ends it now. */
export const addRestEndListener = (listener: (rest: Rest) => void) =>
  native.addListener('onRestEndChange', listener);

/**
 * Calls `listener` when the notification's button ticked off a set. It is up to the app to log it
 * and to show what comes next: without a listener the button opens the app instead.
 */
export const addSetCompleteListener = (listener: (setId: string) => void) =>
  native.addListener('onSetComplete', ({ setId }) => listener(setId));

export const areNotificationsEnabled = () => native.areNotificationsEnabled();
