import { MAX_REST_SECONDS } from './settings';

/** One tap on the rest stepper. */
export const REST_STEP_SECONDS = 15;

/**
 * The rest after one step up or down: to the next multiple of the step in that direction,
 * so an odd value like 50 s goes to 60 or 45, and never below zero or above the maximum.
 */
export function stepRestSeconds(current: number, direction: 1 | -1): number {
  const next =
    direction === 1
      ? (Math.floor(current / REST_STEP_SECONDS) + 1) * REST_STEP_SECONDS
      : (Math.ceil(current / REST_STEP_SECONDS) - 1) * REST_STEP_SECONDS;
  return Math.min(Math.max(next, 0), MAX_REST_SECONDS);
}
