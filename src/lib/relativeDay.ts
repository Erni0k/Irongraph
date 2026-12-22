import { dayOf } from './calendar';

/** How long ago a day was, in the coarsest unit that still reads naturally. */
export type RelativeDay =
  | { unit: 'today' }
  | { unit: 'yesterday' }
  | { unit: 'days' | 'weeks' | 'months' | 'years'; count: number };

/** "Today", "Yesterday", "3 days ago", "2 weeks ago", ... Times in the future count as today. */
export function relativeDay(then: number, now: number): RelativeDay {
  const days = dayOf(now) - dayOf(then);
  if (days <= 0) {
    return { unit: 'today' };
  }
  if (days === 1) {
    return { unit: 'yesterday' };
  }
  if (days < 7) {
    return { unit: 'days', count: days };
  }
  if (days < 30) {
    return { unit: 'weeks', count: Math.floor(days / 7) };
  }
  if (days < 365) {
    return { unit: 'months', count: Math.floor(days / 30) };
  }
  return { unit: 'years', count: Math.floor(days / 365) };
}
