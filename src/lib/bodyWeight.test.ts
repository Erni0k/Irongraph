import { bodyWeightSeries, parseBodyWeight } from './bodyWeight';

describe('parseBodyWeight', () => {
  it('reads the unit of the settings', () => {
    expect(parseBodyWeight('80,5', 'kg', null)).toBe(80.5);
    expect(parseBodyWeight('176.4', 'lbs', null)).toBeCloseTo(80.0137, 3);
  });

  it('refuses text, zero, negative and impossible values', () => {
    for (const text of ['', 'abc', '0', '-80', '805']) {
      expect(parseBodyWeight(text, 'kg', null)).toBeNull();
    }
    expect(parseBodyWeight('805', 'lbs', null)).not.toBeNull();
  });

  it('keeps the exact current value when its text was not changed', () => {
    expect(parseBodyWeight('176.37', 'lbs', 80)).toBe(80);
    expect(parseBodyWeight('176.38', 'lbs', 80)).not.toBe(80);
  });
});

describe('bodyWeightSeries', () => {
  it('runs from the oldest entry in the period to the newest', () => {
    const entries = [
      { measuredAt: 30, weightKg: 80 },
      { measuredAt: 20, weightKg: 81 },
      { measuredAt: 10, weightKg: 82 },
    ];
    expect(bodyWeightSeries(entries, 20)).toEqual([
      { time: 20, value: 81 },
      { time: 30, value: 80 },
    ]);
    expect(bodyWeightSeries(entries, -Infinity)).toHaveLength(3);
  });
});
