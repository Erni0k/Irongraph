import { dayOf, monthOf, weekOf } from '@/lib/calendar';

import { dayText, momentText, monthName, monthText, weekText, WEEKDAY_NAMES } from './dates';

describe('dates', () => {
  it('names days, months and weekdays from Monday on', () => {
    // Late in the evening, where a slip of the time zone would show the next or previous day.
    const day = dayOf(new Date(2026, 0, 5, 23, 30).getTime());
    expect(dayText(day)).toMatch(/^Mon,? 5 Jan 2026$/);
    expect(monthText(monthOf(day))).toBe('January 2026');
    expect(monthName(monthOf(day))).toBe('January');
    expect(weekText(weekOf(day))).toBe('5 Jan – 11 Jan 2026');
    expect(weekText(weekOf(day) - 1)).toBe('29 Dec – 4 Jan 2026');
    expect(WEEKDAY_NAMES).toEqual(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);
  });

  it('names points in time in local time', () => {
    expect(momentText(new Date(2026, 0, 5, 23, 5).getTime())).toMatch(/^Mon,? 5 Jan 2026 · 23:05$/);
  });
});
