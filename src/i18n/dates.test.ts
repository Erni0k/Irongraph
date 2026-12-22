import { dayOf, monthOf } from '@/lib/calendar';

import { dayText, monthText, WEEKDAY_NAMES } from './dates';

describe('dates', () => {
  it('names days, months and weekdays from Monday on', () => {
    // Late in the evening, where a slip of the time zone would show the next or previous day.
    const day = dayOf(new Date(2026, 0, 5, 23, 30).getTime());
    expect(dayText(day)).toMatch(/^Mon,? 5 Jan 2026$/);
    expect(monthText(monthOf(day))).toBe('January 2026');
    expect(WEEKDAY_NAMES).toEqual(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);
  });
});
