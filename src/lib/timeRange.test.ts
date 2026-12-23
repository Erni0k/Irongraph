import { dayOf } from './calendar';
import { rangeFirstDay, rangeStart } from './timeRange';

describe('rangeStart', () => {
  const today = dayOf(new Date(2026, 2, 31, 15, 30).getTime());

  it('goes back whole days, today included', () => {
    expect(rangeStart('month', today)).toBe(new Date(2026, 2, 2).getTime());
    expect(rangeStart('quarter', today)).toBe(new Date(2025, 11, 31).getTime());
    expect(rangeStart('year', today)).toBe(new Date(2025, 3, 1).getTime());
  });

  it('has no start for everything', () => {
    expect(rangeStart('all', today)).toBe(-Infinity);
    expect(rangeFirstDay('all', today)).toBe(-Infinity);
  });
});
