import type { E1rmFormula } from './settings';
import { liftVolumeKg, type Lift } from './workoutStats';

/** The formulas get unreliable with more reps than this (SPEC §9). */
export const MAX_E1RM_REPS = 10;

/** Rep records are kept for 1 rep up to this many. */
export const MAX_RECORD_REPS = 12;

const E1RM: Record<E1rmFormula, (lift: Lift) => number> = {
  epley: ({ weightKg, reps }) => weightKg * (1 + reps / 30),
  brzycki: ({ weightKg, reps }) => (weightKg * 36) / (37 - reps),
};

/**
 * The estimated one-rep max in kilograms; null with too many reps for an estimate, and without
 * added load, where the formulas have nothing to scale.
 */
export function estimateOneRepMax(lift: Lift, formula: E1rmFormula): number | null {
  if (lift.weightKg <= 0 || lift.reps > MAX_E1RM_REPS) {
    return null;
  }
  return lift.reps === 1 ? lift.weightKg : E1RM[formula](lift);
}

/** The highest of `values`; null when there is none. */
export const highest = (values: readonly (number | null)[]): number | null =>
  values
    .filter((value) => value !== null)
    .reduce<number | null>((best, value) => (best === null || value > best ? value : best), null);

/** Without added load there is no volume, rather than a volume of 0. */
export const volumeOrNull = (volumeKg: number): number | null => (volumeKg > 0 ? volumeKg : null);

/** What a single set can be the best at (SPEC §9), besides rep records. */
export type SetMetric = 'heaviest_weight' | 'e1rm' | 'set_volume' | 'most_reps';

/** The best of some sets by each metric, in kilograms or reps; null when no set has a value. */
export type SetBests = Record<SetMetric, number | null>;

export const setBests = (lifts: readonly Lift[], formula: E1rmFormula): SetBests => ({
  heaviest_weight: highest(lifts.map((lift) => lift.weightKg)),
  e1rm: highest(lifts.map((lift) => estimateOneRepMax(lift, formula))),
  set_volume: highest(lifts.map((lift) => volumeOrNull(liftVolumeKg(lift)))),
  most_reps: highest(lifts.map((lift) => lift.reps)),
});

/** The heaviest weight in kilograms done for at least 1, 2, ... `MAX_RECORD_REPS` reps. */
export const repRecords = (lifts: readonly Lift[]): (number | null)[] =>
  Array.from({ length: MAX_RECORD_REPS }, (_, index) =>
    highest(lifts.filter((lift) => lift.reps > index).map((lift) => lift.weightKg)),
  );

/** The metrics that count as a new record when a set beats them, along with rep records. */
const BREAKABLE_METRICS = [
  'heaviest_weight',
  'e1rm',
  'set_volume',
] as const satisfies readonly SetMetric[];

/** A record that some sets broke, with its new value in kilograms. */
export type NewRecord =
  | { kind: (typeof BREAKABLE_METRICS)[number]; value: number }
  | { kind: 'rep_record'; reps: number; value: number };

/** Closer values are the same: unit conversion and the e1RM formulas leave tiny errors. */
const TOLERANCE_KG = 0.001;

const beats = (value: number | null, earlier: number | null): value is number =>
  value !== null && (earlier === null || value - earlier > TOLERANCE_KG);

/**
 * The records `lifts` broke over the `earlier` ones, each with its final value (SPEC §9). The
 * first lift ever has nothing to beat: it only sets the mark for the others.
 *
 * One weight often breaks the records for several rep counts; only the highest count is listed.
 */
export function newRecords(
  earlier: readonly Lift[],
  lifts: readonly Lift[],
  formula: E1rmFormula,
): NewRecord[] {
  const known = earlier.length > 0 ? earlier : lifts.slice(0, 1);
  const all = [...known, ...lifts];

  const before = setBests(known, formula);
  const after = setBests(all, formula);
  const metrics = BREAKABLE_METRICS.flatMap((kind) => {
    const value = after[kind];
    return beats(value, before[kind]) ? [{ kind, value }] : [];
  });

  const repsBefore = repRecords(known);
  const repsAfter = repRecords(all);
  const reps = repsAfter.flatMap((value, index) =>
    beats(value, repsBefore[index] ?? null) && beats(value, repsAfter[index + 1] ?? null)
      ? [{ kind: 'rep_record' as const, reps: index + 1, value }]
      : [],
  );
  return [...metrics, ...reps];
}
