import { formatTimeOfDay, maskTimeInput, minutesOfDay, parseTimeInput } from './timeOfDay';

describe('time of day', () => {
  it('reads the local clock', () => {
    expect(minutesOfDay(new Date(2026, 0, 5, 18, 5, 42).getTime())).toBe(18 * 60 + 5);
  });

  it('formats with two digits each', () => {
    expect([0, 450, 1439].map(formatTimeOfDay)).toEqual(['00:00', '07:30', '23:59']);
  });

  it('puts the colon in while typing', () => {
    expect(['1', '18', '183', '18:30', '18305'].map(maskTimeInput)).toEqual([
      '1',
      '18',
      '18:3',
      '18:30',
      '18:30',
    ]);
    expect(['9', '93', '9:30', '0005', ''].map(maskTimeInput)).toEqual([
      '9',
      '9:3',
      '9:30',
      '00:05',
      '',
    ]);
  });

  it('parses complete times only', () => {
    expect(parseTimeInput('18:30')).toBe(1110);
    expect(parseTimeInput('9:05')).toBe(545);
    expect(['', '18', '18:3', '24:00', '18:60'].map(parseTimeInput)).toEqual(Array(5).fill(null));
  });
});
