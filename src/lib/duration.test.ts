import { elapsedSecondsSince, formatElapsed } from './duration';

describe('elapsedSecondsSince', () => {
  const start = Date.UTC(2026, 0, 1, 10, 0, 0);

  it('counts whole seconds since the start', () => {
    expect(elapsedSecondsSince(start, start)).toBe(0);
    expect(elapsedSecondsSince(start, start + 999)).toBe(0);
    expect(elapsedSecondsSince(start, start + 1000)).toBe(1);
    expect(elapsedSecondsSince(start, start + (17 * 60 + 20) * 1000 + 500)).toBe(1040);
  });

  it('treats a start in the future as zero', () => {
    expect(elapsedSecondsSince(start, start - 5000)).toBe(0);
  });
});

describe('formatElapsed', () => {
  it.each([
    [0, '0:00'],
    [9, '0:09'],
    [59, '0:59'],
    [60, '1:00'],
    [17 * 60 + 20, '17:20'],
    [3599, '59:59'],
    [3600, '1:00:00'],
    [3600 + 61, '1:01:01'],
    [10 * 3600 + 5 * 60, '10:05:00'],
  ])('formats %d s as %s', (input, expected) => {
    expect(formatElapsed(input)).toBe(expected);
  });

  it('truncates fractional seconds', () => {
    expect(formatElapsed(59.9)).toBe('0:59');
  });

  it.each([-5, Number.NaN, Number.POSITIVE_INFINITY])('treats %d as zero', (input) => {
    expect(formatElapsed(input)).toBe('0:00');
  });
});
