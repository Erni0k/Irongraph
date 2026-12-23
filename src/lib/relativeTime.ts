import { relativeDay, type RelativeDay } from './relativeDay';

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;

/** How long ago something was, to the minute at first and in days later on. */
export type RelativeTime =
  { unit: 'now' } | { unit: 'minutes' | 'hours'; count: number } | RelativeDay;

/**
 * "Just now", "31 min ago", "5 h ago" within the day, then as `relativeDay`. Minutes run past
 * midnight, so ten minutes ago is never "yesterday". Times in the future count as now.
 */
export function relativeTime(then: number, now: number): RelativeTime {
  const elapsed = now - then;
  if (elapsed < MINUTE_MS) {
    return { unit: 'now' };
  }
  if (elapsed < HOUR_MS) {
    return { unit: 'minutes', count: Math.floor(elapsed / MINUTE_MS) };
  }
  const day = relativeDay(then, now);
  return day.unit === 'today' ? { unit: 'hours', count: Math.floor(elapsed / HOUR_MS) } : day;
}
