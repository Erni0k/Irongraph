import { t, tCount } from '@/i18n';
import { formatElapsed } from '@/lib/duration';
import type { ExerciseType } from '@/lib/exerciseCatalog';
import {
  fieldContext,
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

const signedWeight = (kg: number, { unit, signedWeight }: FieldContext) =>
  `${signedWeight && kg > 0 ? '+' : ''}${formatWeight(kg, unit)}`;

const distanceText = (meters: number) => {
  const distance = formatDistance(meters);
  return `${distance.value} ${t(`unit.${distance.unit}`)}`;
};

/** How a stored target reads in lists, per field. */
const TARGET_DISPLAY: Record<MeasureField, (value: number, context: FieldContext) => string> = {
  weight: (kg, context) => `${signedWeight(kg, context)} ${t(`unit.${context.unit}`)}`,
  reps: (reps) => tCount('plan.reps', reps),
  duration: formatElapsed,
  distance: distanceText,
};

/** "100 kg · 5 reps", "+10 kg · 8 reps", "2.5 km · 12:00", or "No targets". */
export function setTargetsText(set: SetTargets, type: ExerciseType, unit: WeightUnit): string {
  const context = fieldContext(type, unit);
  const parts = measureFields(type).flatMap((field) => {
    const value = set[TARGET_COLUMNS[field]];
    return value === null ? [] : [TARGET_DISPLAY[field](value, context)];
  });
  return parts.length === 0 ? t('plan.noTargets') : parts.join(` ${t('common.separator')} `);
}

/** The same without units except for distance, for the narrow "previous" column under the inputs' titles. */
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
  return measureFields(type)
    .flatMap((field) => {
      const value = set[VALUE_COLUMNS[field]];
      return value === null ? [] : [COMPACT_DISPLAY[field](value, context)];
    })
    .join(` ${t('set.times')} `);
}

/** "3240 kg": volumes are whole numbers. */
export const volumeText = (kg: number, unit: WeightUnit) =>
  `${formatDecimal(weightFromKg(kg, unit), 0)} ${t(`unit.${unit}`)}`;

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
