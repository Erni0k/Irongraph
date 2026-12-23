import { relativeTime } from './relativeTime';

// Local times, so the calendar maths holds in any time zone the tests run in.
const at = (day: number, hour: number, minute = 0, second = 0) =>
  new Date(2026, 0, day, hour, minute, second).getTime();

describe('relativeTime', () => {
  it('is now for less than a minute, and for the future', () => {
    expect(relativeTime(at(5, 12), at(5, 12, 0, 59))).toEqual({ unit: 'now' });
    expect(relativeTime(at(5, 12), at(5, 11))).toEqual({ unit: 'now' });
  });

  it('counts whole minutes and hours', () => {
    expect(relativeTime(at(5, 12), at(5, 12, 1))).toEqual({ unit: 'minutes', count: 1 });
    expect(relativeTime(at(5, 12), at(5, 12, 31, 40))).toEqual({ unit: 'minutes', count: 31 });
    expect(relativeTime(at(5, 12), at(5, 12, 59, 59))).toEqual({ unit: 'minutes', count: 59 });
    expect(relativeTime(at(5, 12), at(5, 13))).toEqual({ unit: 'hours', count: 1 });
    expect(relativeTime(at(5, 0), at(5, 23, 59))).toEqual({ unit: 'hours', count: 23 });
  });

  it('counts minutes past midnight, and days after that', () => {
    expect(relativeTime(at(5, 23, 50), at(6, 0, 10))).toEqual({ unit: 'minutes', count: 20 });
    expect(relativeTime(at(5, 23), at(6, 0, 10))).toEqual({ unit: 'yesterday' });
    expect(relativeTime(at(5, 12), at(8, 12))).toEqual({ unit: 'days', count: 3 });
    expect(relativeTime(at(5, 12), at(20, 12))).toEqual({ unit: 'weeks', count: 2 });
  });
});
