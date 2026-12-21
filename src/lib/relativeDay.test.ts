import { calendarDaysBetween, relativeDay } from './relativeDay';

// Local times, so the calendar maths holds in any time zone the tests run in.
const at = (day: number, hour = 12) => new Date(2026, 0, day, hour).getTime();

describe('relativeDay', () => {
  it('counts calendar days, not 24-hour spans', () => {
    expect(calendarDaysBetween(at(5, 23), at(6, 1))).toBe(1);
    expect(relativeDay(at(5, 23), at(6, 1))).toEqual({ unit: 'yesterday' });
    expect(relativeDay(at(6, 1), at(6, 23))).toEqual({ unit: 'today' });
  });

  it('picks the coarsest natural unit', () => {
    const now = new Date(2027, 2, 31, 12).getTime();
    const ago = (days: number) => now - days * 24 * 60 * 60 * 1000;
    expect(relativeDay(ago(3), now)).toEqual({ unit: 'days', count: 3 });
    expect(relativeDay(ago(7), now)).toEqual({ unit: 'weeks', count: 1 });
    expect(relativeDay(ago(29), now)).toEqual({ unit: 'weeks', count: 4 });
    expect(relativeDay(ago(30), now)).toEqual({ unit: 'months', count: 1 });
    expect(relativeDay(ago(364), now)).toEqual({ unit: 'months', count: 12 });
    expect(relativeDay(ago(800), now)).toEqual({ unit: 'years', count: 2 });
  });

  it('counts a time in the future as today', () => {
    expect(relativeDay(at(9), at(6))).toEqual({ unit: 'today' });
  });
});
