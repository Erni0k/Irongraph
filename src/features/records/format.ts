import {
  quantityText,
  volumeQuantity,
  weightQuantity,
  weightText,
  type Quantity,
} from '@/features/sets/format';
import { t, tCount } from '@/i18n';
import type { SessionMetric } from '@/lib/exerciseStats';
import type { NewRecord, SetMetric } from '@/lib/records';
import type { FieldContext } from '@/lib/setFields';
import { weightFromKg, type WeightUnit } from '@/lib/units';

/** Everything that has a record or a chart. */
export type Metric = SessionMetric | SetMetric;

export const metricLabel = (metric: Metric) => t(`metric.${metric}`);

type Display = {
  quantity: (value: number, context: FieldContext) => Quantity;
  /** The value as a bare number in the user's unit, for the axis of a chart. */
  axis: (value: number, unit: WeightUnit) => number;
};

const WEIGHT: Display = { quantity: weightQuantity, axis: weightFromKg };
// An estimate; more decimals would only look precise.
const ESTIMATE: Display = { ...WEIGHT, quantity: (kg, context) => weightQuantity(kg, context, 1) };
const VOLUME: Display = { ...WEIGHT, quantity: (kg, { unit }) => volumeQuantity(kg, unit) };
const REPS: Display = {
  quantity: (reps) => ({ value: tCount('set.reps', reps) }),
  axis: (reps) => reps,
};

/** How each metric shows its stored value: kilograms or reps. */
export const METRIC_DISPLAY: Record<Metric, Display> = {
  heaviest_weight: WEIGHT,
  e1rm: ESTIMATE,
  set_volume: VOLUME,
  session_volume: VOLUME,
  most_reps: REPS,
  total_reps: REPS,
};

/** "102.5 kg", "8 reps". */
export const metricText = (metric: Metric, value: number, context: FieldContext) =>
  quantityText(METRIC_DISPLAY[metric].quantity(value, context));

/** What a new record is about and its value: "5-rep record" and "100 kg". */
export const newRecordTexts = (
  record: NewRecord,
  context: FieldContext,
): { label: string; value: string } =>
  record.kind === 'rep_record'
    ? {
        label: t('records.repRecord', { reps: record.reps }),
        value: weightText(record.value, context),
      }
    : {
        label: metricLabel(record.kind),
        value: metricText(record.kind, record.value, context),
      };
