import { formatElapsed } from './duration';
import type { ExerciseType } from './exerciseCatalog';
import {
  formatDecimal,
  formatWeight,
  kmToMeters,
  parseDecimalInput,
  parseDurationInput,
  weightToKg,
  type WeightUnit,
} from './units';

/** Optional targets of a planned set, in stored units (kg, seconds, meters). */
export type SetTargets = {
  targetReps: number | null;
  targetWeightKg: number | null;
  targetDurationS: number | null;
  targetDistanceM: number | null;
};

/** A target a set can have; which ones depends on the exercise type. */
export type TargetField = 'weight' | 'reps' | 'duration' | 'distance';

const TARGET_FIELDS: Record<ExerciseType, readonly TargetField[]> = {
  weight_reps: ['weight', 'reps'],
  bodyweight_reps: ['weight', 'reps'],
  duration: ['duration'],
  distance_duration: ['distance', 'duration'],
};

/** The targets of a set of the given exercise type, in the order they are shown. */
export const targetFields = (type: ExerciseType): readonly TargetField[] => TARGET_FIELDS[type];

/** Body-weight exercises store the added load as weight: negative is assistance (SPEC §4). */
export const isSignedWeight = (type: ExerciseType): boolean => type === 'bodyweight_reps';

/** The kind of text a target input takes, which picks the keyboard. */
export type TargetInputKind = 'decimal' | 'signedDecimal' | 'integer' | 'duration';

/** What target inputs and texts depend on besides the field: units, and signed weight. */
export type TargetContext = {
  unit: WeightUnit;
  signedWeight: boolean;
};

/** The parsed input: `null` for an empty field, or `undefined` when the text is not valid. */
export type ParsedTarget = number | null | undefined;

type TargetSpec = {
  column: keyof SetTargets;
  /** The input kind; only weight changes with `signedWeight`. */
  input: (signedWeight: boolean) => TargetInputKind;
  /** Non-blank text to the stored unit, or `undefined` when it is not a valid target. */
  parse: (text: string, options: TargetContext) => number | undefined;
  /** A stored value as the text of its input. */
  format: (value: number, unit: WeightUnit) => string;
};

/** Everything about each target field: where it is stored and how its input reads and writes. */
export const TARGETS: Record<TargetField, TargetSpec> = {
  weight: {
    column: 'targetWeightKg',
    input: (signedWeight) => (signedWeight ? 'signedDecimal' : 'decimal'),
    parse: (text, { unit, signedWeight }) => {
      const value = parseDecimalInput(text);
      return value === null || (!signedWeight && value < 0) ? undefined : weightToKg(value, unit);
    },
    format: formatWeight,
  },
  reps: {
    column: 'targetReps',
    input: () => 'integer',
    parse: (text) => (/^\s*\d+\s*$/.test(text) && Number(text) > 0 ? Number(text) : undefined),
    format: String,
  },
  duration: {
    column: 'targetDurationS',
    input: () => 'duration',
    parse: (text) => {
      const seconds = parseDurationInput(text);
      return seconds === null || seconds === 0 ? undefined : seconds;
    },
    format: formatElapsed,
  },
  distance: {
    column: 'targetDistanceM',
    input: () => 'decimal',
    parse: (text) => {
      const km = parseDecimalInput(text);
      return km === null || km <= 0 ? undefined : kmToMeters(km);
    },
    // Typed in kilometers.
    format: (meters) => formatDecimal(meters / 1000, 3),
  },
};

/** A stored target as the text of its input; empty for no target. */
export function formatTargetInput(field: TargetField, value: number | null, unit: WeightUnit) {
  return value === null ? '' : TARGETS[field].format(value, unit);
}

/** Parses the text of a target input into the stored unit (kg, whole seconds, meters). */
export function parseTargetInput(
  field: TargetField,
  text: string,
  options: TargetContext,
): ParsedTarget {
  return text.trim() === '' ? null : TARGETS[field].parse(text, options);
}
