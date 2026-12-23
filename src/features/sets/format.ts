import { t, tCount } from '@/i18n';
import { joinDetails } from '@/i18n/labels';
import { formatElapsed } from '@/lib/duration';
import type { ExerciseType } from '@/lib/exerciseCatalog';
import {
  fieldContext,
  formatFieldInput,
  measureFields,
  TARGET_COLUMNS,
  VALUE_COLUMNS,
  type FieldContext,
  type MeasureField,
  type SetField,
  type SetMeasures,
  type SetTargets,
} from '@/lib/setFields';
import {
  formatDecimal,
  formatDistance,
  formatWeight,
  weightFromKg,
  type WeightUnit,
} from '@/lib/units';
import type { WorkoutTotals } from '@/lib/workoutStats';

const signedWeight = (
  kg: number,
  { unit, signedWeight }: FieldContext,
  maxDecimals?: number,
): string => `${signedWeight && kg > 0 ? '+' : ''}${formatWeight(kg, unit, maxDecimals)}`;

/** A value apart from its unit, if it has one, for places that show the two differently. */
export type Quantity = { value: string; unit?: string };

export const quantityText = ({ value, unit }: Quantity) =>
  unit === undefined ? value : `${value} ${unit}`;

/** "100" and "kg"; for body-weight exercises "+10", "-20", or "Body weight" without a unit. */
export const weightQuantity = (
  kg: number,
  context: FieldContext,
  maxDecimals?: number,
): Quantity =>
  context.signedWeight && kg === 0
    ? { value: t('set.bodyWeight') }
    : { value: signedWeight(kg, context, maxDecimals), unit: t(`unit.${context.unit}`) };

/** "100 kg", "+10 kg", "Body weight". */
export const weightText = (kg: number, context: FieldContext, maxDecimals?: number): string =>
  quantityText(weightQuantity(kg, context, maxDecimals));

const distanceText = (meters: number) => {
  const distance = formatDistance(meters);
  return `${distance.value} ${t(`unit.${distance.unit}`)}`;
};

/** How a stored value reads in lists, per field. */
const VALUE_DISPLAY: Record<MeasureField, (value: number, context: FieldContext) => string> = {
  weight: weightText,
  reps: (reps) => tCount('set.reps', reps),
  duration: formatElapsed,
  distance: distanceText,
};

/** "100 kg", "5 reps": the fields of the exercise type that have a value. */
function measureTexts(
  type: ExerciseType,
  unit: WeightUnit,
  valueOf: (field: MeasureField) => number | null,
): string[] {
  const context = fieldContext(type, unit);
  return measureFields(type).flatMap((field) => {
    const value = valueOf(field);
    return value === null ? [] : [VALUE_DISPLAY[field](value, context)];
  });
}

const valueTexts = (set: SetMeasures, type: ExerciseType, unit: WeightUnit) =>
  measureTexts(type, unit, (field) => set[VALUE_COLUMNS[field]]);

/** "100 kg · 5 reps", "+10 kg · 8 reps", "2.5 km · 12:00", or "No targets". */
export const setTargetsText = (set: SetTargets, type: ExerciseType, unit: WeightUnit): string =>
  joinDetails(measureTexts(type, unit, (field) => set[TARGET_COLUMNS[field]])) ||
  t('plan.noTargets');

/** The same for a logged set, with its RPE if it was rated: "100 kg · 5 reps · RPE 8". */
export function loggedSetText(
  set: SetMeasures & { rpe: number | null },
  type: ExerciseType,
  unit: WeightUnit,
): string {
  const rpe =
    set.rpe === null ? [] : [t('set.rpe', { value: formatFieldInput('rpe', set.rpe, unit) })];
  return joinDetails([...valueTexts(set, type, unit), ...rpe]) || t('set.emptyValue');
}

const joinMeasures = (texts: readonly string[]) => texts.join(` ${t('set.times')} `);

/** What a set takes, in one phrase: "100 kg × 5 reps", "12:00"; empty for a set without values. */
export const setPhrase = (set: SetMeasures, type: ExerciseType, unit: WeightUnit): string =>
  joinMeasures(valueTexts(set, type, unit));

/** Values without units except for distance, for the narrow "previous" column under the inputs' titles. */
const COMPACT_DISPLAY: Record<MeasureField, (value: number, context: FieldContext) => string> = {
  weight: signedWeight,
  reps: String,
  duration: formatElapsed,
  distance: distanceText,
};

/** "100 × 5", "8" for plain body weight, "2.5 km × 12:00". */
export function compactSetText(
  set: SetMeasures,
  type: ExerciseType,
  context: FieldContext,
): string {
  return joinMeasures(
    measureFields(type).flatMap((field) => {
      const value = set[VALUE_COLUMNS[field]];
      return value === null ? [] : [COMPACT_DISPLAY[field](value, context)];
    }),
  );
}

/** "3240" and "kg": volumes are whole numbers. */
export const volumeQuantity = (kg: number, unit: WeightUnit): Quantity => ({
  value: formatDecimal(weightFromKg(kg, unit), 0),
  unit: t(`unit.${unit}`),
});

/** "3240 kg". */
export const volumeText = (kg: number, unit: WeightUnit) => quantityText(volumeQuantity(kg, unit));

/** "3240 kg · 18 sets". */
export const totalsText = ({ volumeKg, workingSets }: WorkoutTotals, unit: WeightUnit) =>
  joinDetails([volumeText(volumeKg, unit), tCount('set.count', workingSets)]);

/** Column titles of set inputs, per field: "kg", "+/− kg", "Reps", "Time", "km", "RPE". */
const FIELD_TITLES: Record<SetField, (context: FieldContext) => string> = {
  weight: ({ unit, signedWeight }) =>
    t(signedWeight ? 'setField.addedWeight' : 'setField.weight', { unit: t(`unit.${unit}`) }),
  reps: () => t('setField.reps'),
  duration: () => t('setField.duration'),
  distance: () => t('unit.km'),
  rpe: () => t('setField.rpe'),
};

export const fieldTitle = (field: SetField, context: FieldContext) => FIELD_TITLES[field](context);
