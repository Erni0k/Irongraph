import {
  formatFieldInput,
  fieldContext,
  measureFields,
  parseFieldInput,
  SET_FIELDS,
} from './setFields';
import { KG_PER_LB } from './units';

const kg = { unit: 'kg', signedWeight: false } as const;

describe('parseFieldInput', () => {
  it('treats an empty field as no value', () => {
    expect(parseFieldInput('weight', '  ', kg)).toBeNull();
    expect(parseFieldInput('reps', '', kg)).toBeNull();
  });

  it('parses weights in the user unit into kilograms', () => {
    expect(parseFieldInput('weight', '102,5', kg)).toBe(102.5);
    expect(parseFieldInput('weight', '225', { unit: 'lbs', signedWeight: false })).toBeCloseTo(
      225 * KG_PER_LB,
    );
  });

  it('accepts negative weight only for assisted body-weight sets', () => {
    expect(parseFieldInput('weight', '-10', kg)).toBeUndefined();
    expect(parseFieldInput('weight', '-10', { unit: 'kg', signedWeight: true })).toBe(-10);
  });

  it('accepts whole positive reps only', () => {
    expect(parseFieldInput('reps', '8', kg)).toBe(8);
    expect(parseFieldInput('reps', '0', kg)).toBeUndefined();
    expect(parseFieldInput('reps', '7.5', kg)).toBeUndefined();
    expect(parseFieldInput('reps', 'ten', kg)).toBeUndefined();
  });

  it('parses durations and distances', () => {
    expect(parseFieldInput('duration', '1:30', kg)).toBe(90);
    expect(parseFieldInput('duration', '0', kg)).toBeUndefined();
    expect(parseFieldInput('distance', '2,5', kg)).toBe(2500);
    expect(parseFieldInput('distance', '0', kg)).toBeUndefined();
  });

  it('accepts RPE from 1 to 10 in half steps', () => {
    expect(parseFieldInput('rpe', '8,5', kg)).toBe(8.5);
    expect(parseFieldInput('rpe', '10', kg)).toBe(10);
    expect(parseFieldInput('rpe', '8.3', kg)).toBeUndefined();
    expect(parseFieldInput('rpe', '0.5', kg)).toBeUndefined();
    expect(parseFieldInput('rpe', '11', kg)).toBeUndefined();
  });
});

describe('formatFieldInput', () => {
  it('shows stored values in the units of the inputs', () => {
    expect(formatFieldInput('weight', null, 'kg')).toBe('');
    expect(formatFieldInput('weight', 102.5, 'kg')).toBe('102.5');
    expect(formatFieldInput('weight', 100 * KG_PER_LB, 'lbs')).toBe('100');
    expect(formatFieldInput('reps', 8, 'kg')).toBe('8');
    expect(formatFieldInput('duration', 90, 'kg')).toBe('1:30');
    expect(formatFieldInput('distance', 2500, 'kg')).toBe('2.5');
  });

  it('round-trips with parsing', () => {
    const value = parseFieldInput('weight', formatFieldInput('weight', 60, 'kg'), kg);
    expect(value).toBe(60);
  });
});

describe('measure fields', () => {
  it('offers the measures that fit the exercise type', () => {
    expect(measureFields('weight_reps')).toEqual(['weight', 'reps']);
    expect(measureFields('bodyweight_reps')).toEqual(['weight', 'reps']);
    expect(measureFields('duration')).toEqual(['duration']);
    expect(measureFields('distance_duration')).toEqual(['distance', 'duration']);
  });

  it('signs the weight of body-weight exercises only', () => {
    expect(fieldContext('bodyweight_reps', 'kg')).toEqual({ unit: 'kg', signedWeight: true });
    expect(fieldContext('weight_reps', 'lbs')).toEqual({ unit: 'lbs', signedWeight: false });
    expect(SET_FIELDS.weight.input(true)).toBe('signedDecimal');
    expect(SET_FIELDS.weight.input(false)).toBe('decimal');
    expect(SET_FIELDS.reps.input(true)).toBe('integer');
    expect(SET_FIELDS.duration.input(false)).toBe('duration');
  });
});
