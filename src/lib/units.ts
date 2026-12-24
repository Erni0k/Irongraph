/**
 * Unit conversion and number formatting for display and input (SPEC §15).
 * Stored values are always kilograms, meters and seconds; these helpers only run at the edges.
 */

export const WEIGHT_UNITS = ['kg', 'lbs'] as const;
export type WeightUnit = (typeof WEIGHT_UNITS)[number];

/** Exact by definition (international avoirdupois pound). */
export const KG_PER_LB = 0.45359237;
/** Exact by definition (international mile). */
export const METERS_PER_MILE = 1609.344;

/** A stored weight in kilograms, expressed in the user's unit. */
export function weightFromKg(kg: number, unit: WeightUnit): number {
  return unit === 'kg' ? kg : kg / KG_PER_LB;
}

/** A weight entered in the user's unit, converted to kilograms for storage. */
export function weightToKg(value: number, unit: WeightUnit): number {
  return unit === 'kg' ? value : value * KG_PER_LB;
}

/**
 * Formats a number with at most `maxDecimals` decimals and no trailing zeros:
 * `102.5`, `100`, `0.25`. Non-finite input formats as `0`.
 */
export function formatDecimal(value: number, maxDecimals: number): string {
  if (!Number.isFinite(value)) {
    return '0';
  }
  const factor = 10 ** maxDecimals;
  const rounded = Math.round(value * factor) / factor;
  // `|| 0` folds a rounded -0 into 0.
  return String(rounded || 0);
}

/** Narrow and unbreakable, so it never reads as a decimal separator or splits a number. */
const THOUSANDS_SEPARATOR = '\u202F';

/** Like `formatDecimal`, with the thousands set apart: `35 895`. Not for inputs. */
export function formatNumber(value: number, maxDecimals: number): string {
  const [whole, ...decimals] = formatDecimal(value, maxDecimals).split('.');
  return [whole!.replace(/\B(?=(\d{3})+$)/g, THOUSANDS_SEPARATOR), ...decimals].join('.');
}

/** A stored weight as the text of an input next to the unit label, e.g. `102.5` or `225`. */
export function formatWeight(kg: number, unit: WeightUnit, maxDecimals = 2): string {
  return formatDecimal(weightFromKg(kg, unit), maxDecimals);
}

/** Distances under a kilometer show in meters, longer ones in kilometers. */
export type DistanceUnit = 'm' | 'km';

export type FormattedDistance = {
  value: string;
  unit: DistanceUnit;
};

export function formatDistance(meters: number): FormattedDistance {
  if (Math.abs(meters) < 1000) {
    return { value: formatDecimal(meters, 0), unit: 'm' };
  }
  return { value: formatDecimal(meters / 1000, 2), unit: 'km' };
}

export function kmToMeters(km: number): number {
  return km * 1000;
}

/**
 * Parses a number typed on the keyboard. Accepts a decimal comma (`102,5`) and surrounding
 * whitespace; returns `null` for anything that is not a finite number.
 */
export function parseDecimalInput(text: string): number | null {
  const normalized = text.trim().replace(',', '.');
  if (!/^[-+]?(\d+\.?\d*|\.\d+)$/.test(normalized)) {
    return null;
  }
  const value = Number(normalized);
  return Number.isFinite(value) ? value : null;
}

/**
 * Parses a duration typed as `ss`, `m:ss` or `h:mm:ss` into whole seconds.
 * Minutes and seconds after the first field must be below 60. Returns `null` when invalid.
 */
export function parseDurationInput(text: string): number | null {
  const parts = text.trim().split(':');
  if (parts.length > 3 || parts.some((part) => !/^\d+$/.test(part))) {
    return null;
  }
  const numbers = parts.map(Number);
  if (numbers.slice(1).some((value) => value >= 60)) {
    return null;
  }
  return numbers.reduce((total, value) => total * 60 + value, 0);
}

/**
 * Puts the colons into a duration typed on a digits-only keyboard, filling from the right like
 * a kitchen timer: `130` → `1:30`, `4500` → `45:00`. At most `hh:mm:ss`; later digits are cut.
 */
export function maskDurationInput(text: string): string {
  const digits = text.replace(/\D/g, '').replace(/^0+/, '').slice(0, 6);
  return digits.replace(/\B(?=(\d{2})+$)/g, ':');
}
