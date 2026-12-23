import type { SeriesPoint } from './exerciseStats';
import { formatWeight, parseDecimalInput, weightToKg, type WeightUnit } from './units';

/** Heavier than anyone ever was, so a typo like 805 for 80.5 is not saved. */
export const MAX_BODY_WEIGHT_KG = 700;

/**
 * The typed body weight in kilograms, or null when it cannot be one. Text that is still the
 * one shown for `currentKg` gives exactly that, so converting units never drifts a value.
 */
export function parseBodyWeight(
  text: string,
  unit: WeightUnit,
  currentKg: number | null,
): number | null {
  if (currentKg !== null && text === formatWeight(currentKg, unit)) {
    return currentKg;
  }
  const value = parseDecimalInput(text);
  const kg = value === null ? null : weightToKg(value, unit);
  return kg !== null && kg > 0 && kg <= MAX_BODY_WEIGHT_KG ? kg : null;
}

/** Entries, given newest first, as points of a chart from `since` (UTC ms) on, oldest first. */
export const bodyWeightSeries = (
  entries: readonly { measuredAt: number; weightKg: number }[],
  since: number,
): SeriesPoint[] =>
  entries
    .filter(({ measuredAt }) => measuredAt >= since)
    .map(({ measuredAt, weightKg }) => ({ time: measuredAt, value: weightKg }))
    .reverse();
