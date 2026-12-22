/** At least two digits, for clocks: `05`. */
export const pad2 = (value: number) => String(value).padStart(2, '0');

/** Whole seconds from `startedAt` to `now` (both UTC ms). A start in the future counts as zero. */
export function elapsedSecondsSince(startedAt: number, now: number): number {
  return Math.max(0, Math.floor((now - startedAt) / 1000));
}

/** When a finished workout started and ended, UTC ms. */
export type WorkoutTimes = { startedAt: number; endedAt: number };

/** How long a workout took, in whole seconds. */
export const workoutSeconds = ({ startedAt, endedAt }: WorkoutTimes): number =>
  elapsedSecondsSince(startedAt, endedAt);

/**
 * Formats an elapsed time in seconds as `m:ss`, or `h:mm:ss` from one hour up.
 * Fractions are truncated; negative and non-finite input is treated as zero.
 */
export function formatElapsed(totalSeconds: number): string {
  const seconds = Number.isFinite(totalSeconds) ? Math.max(0, Math.floor(totalSeconds)) : 0;
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const rest = seconds % 60;

  if (hours === 0) {
    return `${minutes}:${pad2(rest)}`;
  }
  return `${hours}:${pad2(minutes)}:${pad2(rest)}`;
}
