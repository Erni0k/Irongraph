import { formatElapsed } from './duration';
import type { ExerciseType } from './exerciseCatalog';
import {
  formatDecimal,
  formatWeight,
  kmToMeters,
  maskDurationInput,
  parseDecimalInput,
  parseDurationInput,
  weightToKg,
  type WeightUnit,
} from './units';

/** What a set measures; which ones apply depends on the exercise type. */
export type MeasureField = 'weight' | 'reps' | 'duration' | 'distance';

/** Everything that can be typed for a set: its measures, and the effort of a logged one. */
export type SetField = MeasureField | 'rpe';

/** Logged measures of a set, in stored units (kg, seconds, meters). */
export type SetMeasures = {
  weightKg: number | null;
  reps: number | null;
  durationS: number | null;
  distanceM: number | null;
};

/** Optional targets of a planned set, in stored units. */
export type SetTargets = {
  targetWeightKg: number | null;
  targetReps: number | null;
  targetDurationS: number | null;
  targetDistanceM: number | null;
};

/** Where each field lives on a logged set. */
export const VALUE_COLUMNS = {
  weight: 'weightKg',
  reps: 'reps',
  duration: 'durationS',
  distance: 'distanceM',
  rpe: 'rpe',
} as const satisfies Record<SetField, keyof SetMeasures | 'rpe'>;

/** Where each field lives on a planned set. */
export const TARGET_COLUMNS = {
  weight: 'targetWeightKg',
  reps: 'targetReps',
  duration: 'targetDurationS',
  distance: 'targetDistanceM',
} as const satisfies Record<MeasureField, keyof SetTargets>;

const MEASURE_FIELDS: Record<ExerciseType, readonly MeasureField[]> = {
  weight_reps: ['weight', 'reps'],
  bodyweight_reps: ['weight', 'reps'],
  duration: ['duration'],
  distance_duration: ['distance', 'duration'],
};

/** The measures of a set of the given exercise type, in the order they are shown. */
export const measureFields = (type: ExerciseType): readonly MeasureField[] => MEASURE_FIELDS[type];

/** The columns that a set of the given exercise type has, each with the value from `valueOf`. */
export const pickMeasures = (
  type: ExerciseType,
  valueOf: (column: keyof SetMeasures) => number | null,
): Partial<SetMeasures> =>
  Object.fromEntries(
    measureFields(type).map((field) => [VALUE_COLUMNS[field], valueOf(VALUE_COLUMNS[field])]),
  );

/** What can be typed for a logged set of the given exercise type: its measures, then its RPE. */
export const loggedFields = (type: ExerciseType, withRpe: boolean): readonly SetField[] =>
  withRpe ? [...measureFields(type), 'rpe'] : measureFields(type);

/** The kind of text a set input takes, which picks the keyboard. */
export type SetInputKind = 'decimal' | 'signedDecimal' | 'integer' | 'duration';

/** What set inputs and texts depend on besides the field: units, and signed weight. */
export type FieldContext = {
  unit: WeightUnit;
  signedWeight: boolean;
};

/** Body-weight exercises store the added load as weight: negative is assistance (SPEC §4). */
export const fieldContext = (type: ExerciseType, unit: WeightUnit): FieldContext => ({
  unit,
  signedWeight: type === 'bodyweight_reps',
});

/** The parsed input: `null` for an empty field, or `undefined` when the text is not valid. */
export type ParsedInput = number | null | undefined;

type FieldSpec = {
  /** The input kind; only weight changes with `signedWeight`. */
  input: (signedWeight: boolean) => SetInputKind;
  /** Rewrites the text while it is typed, e.g. to add the colons of a duration. */
  mask?: (text: string) => string;
  /** Non-blank text to the stored unit, or `undefined` when it is not a valid value. */
  parse: (text: string, context: FieldContext) => number | undefined;
  /** A stored value as the text of its input. */
  format: (value: number, unit: WeightUnit) => string;
};

const MIN_RPE = 1;
const MAX_RPE = 10;

/** Everything about each field's input: its keyboard, and how it reads and writes. */
export const SET_FIELDS: Record<SetField, FieldSpec> = {
  weight: {
    input: (signedWeight) => (signedWeight ? 'signedDecimal' : 'decimal'),
    parse: (text, { unit, signedWeight }) => {
      const value = parseDecimalInput(text);
      return value === null || (!signedWeight && value < 0) ? undefined : weightToKg(value, unit);
    },
    format: formatWeight,
  },
  reps: {
    input: () => 'integer',
    parse: (text) => (/^\s*\d+\s*$/.test(text) && Number(text) > 0 ? Number(text) : undefined),
    format: String,
  },
  duration: {
    input: () => 'duration',
    mask: maskDurationInput,
    parse: (text) => {
      const seconds = parseDurationInput(text);
      return seconds === null || seconds === 0 ? undefined : seconds;
    },
    format: formatElapsed,
  },
  distance: {
    input: () => 'decimal',
    parse: (text) => {
      const km = parseDecimalInput(text);
      return km === null || km <= 0 ? undefined : kmToMeters(km);
    },
    // Typed in kilometers.
    format: (meters) => formatDecimal(meters / 1000, 3),
  },
  rpe: {
    input: () => 'decimal',
    // Half steps, as RPE is commonly rated: 7, 7.5, 8, ...
    parse: (text) => {
      const value = parseDecimalInput(text);
      return value !== null && value >= MIN_RPE && value <= MAX_RPE && Number.isInteger(value * 2)
        ? value
        : undefined;
    },
    format: (value) => formatDecimal(value, 1),
  },
};

/** A stored value as the text of its input; empty for no value. */
export function formatFieldInput(field: SetField, value: number | null, unit: WeightUnit) {
  return value === null ? '' : SET_FIELDS[field].format(value, unit);
}

/** Parses the text of a set input into the stored unit (kg, whole seconds, meters). */
export function parseFieldInput(field: SetField, text: string, context: FieldContext): ParsedInput {
  return text.trim() === '' ? null : SET_FIELDS[field].parse(text, context);
}
