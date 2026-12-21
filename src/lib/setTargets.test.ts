import {
  formatTargetInput,
  isSignedWeight,
  parseTargetInput,
  targetFields,
  TARGETS,
} from './setTargets';
import { KG_PER_LB } from './units';

const kg = { unit: 'kg', signedWeight: false } as const;

describe('parseTargetInput', () => {
  it('treats an empty field as no target', () => {
    expect(parseTargetInput('weight', '  ', kg)).toBeNull();
    expect(parseTargetInput('reps', '', kg)).toBeNull();
  });

  it('parses weights in the user unit into kilograms', () => {
    expect(parseTargetInput('weight', '102,5', kg)).toBe(102.5);
    expect(parseTargetInput('weight', '225', { unit: 'lbs', signedWeight: false })).toBeCloseTo(
      225 * KG_PER_LB,
    );
  });

  it('accepts negative weight only for assisted body-weight sets', () => {
    expect(parseTargetInput('weight', '-10', kg)).toBeUndefined();
    expect(parseTargetInput('weight', '-10', { unit: 'kg', signedWeight: true })).toBe(-10);
  });

  it('accepts whole positive reps only', () => {
    expect(parseTargetInput('reps', '8', kg)).toBe(8);
    expect(parseTargetInput('reps', '0', kg)).toBeUndefined();
    expect(parseTargetInput('reps', '7.5', kg)).toBeUndefined();
    expect(parseTargetInput('reps', 'ten', kg)).toBeUndefined();
  });

  it('parses durations and distances', () => {
    expect(parseTargetInput('duration', '1:30', kg)).toBe(90);
    expect(parseTargetInput('duration', '0', kg)).toBeUndefined();
    expect(parseTargetInput('distance', '2,5', kg)).toBe(2500);
    expect(parseTargetInput('distance', '0', kg)).toBeUndefined();
  });
});

describe('formatTargetInput', () => {
  it('shows stored values in the units of the inputs', () => {
    expect(formatTargetInput('weight', null, 'kg')).toBe('');
    expect(formatTargetInput('weight', 102.5, 'kg')).toBe('102.5');
    expect(formatTargetInput('weight', 100 * KG_PER_LB, 'lbs')).toBe('100');
    expect(formatTargetInput('reps', 8, 'kg')).toBe('8');
    expect(formatTargetInput('duration', 90, 'kg')).toBe('1:30');
    expect(formatTargetInput('distance', 2500, 'kg')).toBe('2.5');
  });

  it('round-trips with parsing', () => {
    const value = parseTargetInput('weight', formatTargetInput('weight', 60, 'kg'), kg);
    expect(value).toBe(60);
  });
});

describe('target fields', () => {
  it('offers the targets that fit the exercise type', () => {
    expect(targetFields('weight_reps')).toEqual(['weight', 'reps']);
    expect(targetFields('bodyweight_reps')).toEqual(['weight', 'reps']);
    expect(targetFields('duration')).toEqual(['duration']);
    expect(targetFields('distance_duration')).toEqual(['distance', 'duration']);
  });

  it('signs the weight of body-weight exercises only', () => {
    expect(isSignedWeight('bodyweight_reps')).toBe(true);
    expect(isSignedWeight('weight_reps')).toBe(false);
    expect(TARGETS.weight.input(true)).toBe('signedDecimal');
    expect(TARGETS.weight.input(false)).toBe('decimal');
    expect(TARGETS.reps.input(true)).toBe('integer');
    expect(TARGETS.duration.input(false)).toBe('duration');
  });
});
