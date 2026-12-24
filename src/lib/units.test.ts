import {
  formatDecimal,
  formatDistance,
  formatNumber,
  formatWeight,
  KG_PER_LB,
  kmToMeters,
  maskDurationInput,
  parseDecimalInput,
  parseDurationInput,
  weightFromKg,
  weightToKg,
} from './units';

describe('weight conversion', () => {
  it('converts with the exact pound definition', () => {
    expect(weightToKg(1, 'lbs')).toBe(KG_PER_LB);
    expect(weightFromKg(KG_PER_LB, 'lbs')).toBe(1);
    expect(weightFromKg(100, 'lbs')).toBeCloseTo(220.462262, 6);
  });

  it('round-trips through the user unit', () => {
    expect(weightToKg(weightFromKg(102.5, 'lbs'), 'lbs')).toBeCloseTo(102.5, 10);
    expect(weightFromKg(80, 'kg')).toBe(80);
    expect(weightToKg(80, 'kg')).toBe(80);
  });
});

describe('formatDecimal', () => {
  it('drops trailing zeros and limits decimals', () => {
    expect(formatDecimal(100, 2)).toBe('100');
    expect(formatDecimal(102.5, 2)).toBe('102.5');
    expect(formatDecimal(2.345678, 2)).toBe('2.35');
    expect(formatDecimal(7.96, 1)).toBe('8');
  });

  it('never shows -0 or garbage', () => {
    expect(formatDecimal(-0.001, 2)).toBe('0');
    expect(formatDecimal(Number.NaN, 2)).toBe('0');
    expect(formatDecimal(Number.POSITIVE_INFINITY, 2)).toBe('0');
  });
});

describe('formatNumber', () => {
  it('sets the thousands apart, but not the decimals', () => {
    expect(formatNumber(999, 0)).toBe('999');
    expect(formatNumber(35895, 0)).toBe('35\u202F895');
    expect(formatNumber(-1234567.0625, 4)).toBe('-1\u202F234\u202F567.0625');
  });
});

describe('formatWeight', () => {
  it('shows kilograms as stored', () => {
    expect(formatWeight(102.5, 'kg')).toBe('102.5');
  });

  it('shows a weight entered in pounds as the same round number', () => {
    expect(formatWeight(weightToKg(225, 'lbs'), 'lbs')).toBe('225');
    expect(formatWeight(100, 'lbs')).toBe('220.46');
  });

  it('keeps the sign of assisted body-weight sets', () => {
    expect(formatWeight(-20, 'kg')).toBe('-20');
  });
});

describe('formatDistance', () => {
  it('uses meters below a kilometer', () => {
    expect(formatDistance(400)).toEqual({ value: '400', unit: 'm' });
    expect(formatDistance(999.4)).toEqual({ value: '999', unit: 'm' });
  });

  it('uses kilometers from a kilometer up', () => {
    expect(formatDistance(1000)).toEqual({ value: '1', unit: 'km' });
    expect(formatDistance(5234)).toEqual({ value: '5.23', unit: 'km' });
    expect(formatDistance(kmToMeters(21.0975))).toEqual({ value: '21.1', unit: 'km' });
  });
});

describe('parseDecimalInput', () => {
  it('accepts dots, commas and whitespace', () => {
    expect(parseDecimalInput('102.5')).toBe(102.5);
    expect(parseDecimalInput(' 102,5 ')).toBe(102.5);
    expect(parseDecimalInput('.5')).toBe(0.5);
    expect(parseDecimalInput('20.')).toBe(20);
    expect(parseDecimalInput('-15')).toBe(-15);
  });

  it('rejects anything else', () => {
    expect(parseDecimalInput('')).toBeNull();
    expect(parseDecimalInput('abc')).toBeNull();
    expect(parseDecimalInput('1.2.3')).toBeNull();
    expect(parseDecimalInput('1e3')).toBeNull();
    expect(parseDecimalInput('12kg')).toBeNull();
  });
});

describe('parseDurationInput', () => {
  it('reads seconds, m:ss and h:mm:ss', () => {
    expect(parseDurationInput('45')).toBe(45);
    expect(parseDurationInput('1:30')).toBe(90);
    expect(parseDurationInput('90:00')).toBe(5400);
    expect(parseDurationInput('1:02:03')).toBe(3723);
  });

  it('rejects malformed input', () => {
    expect(parseDurationInput('')).toBeNull();
    expect(parseDurationInput('1:75')).toBeNull();
    expect(parseDurationInput('1:2:3:4')).toBeNull();
    expect(parseDurationInput('1.5')).toBeNull();
    expect(parseDurationInput('-30')).toBeNull();
  });
});

describe('maskDurationInput', () => {
  it('fills minutes and hours from the right', () => {
    expect(maskDurationInput('9')).toBe('9');
    expect(maskDurationInput('90')).toBe('90');
    expect(maskDurationInput('130')).toBe('1:30');
    expect(maskDurationInput('4500')).toBe('45:00');
    expect(maskDurationInput('13000')).toBe('1:30:00');
  });

  it('re-masks its own output as digits are added or removed', () => {
    expect(maskDurationInput('1:300')).toBe('13:00');
    expect(maskDurationInput('1:3')).toBe('13');
    expect(maskDurationInput('')).toBe('');
    expect(maskDurationInput('0:05')).toBe('5');
  });
});
