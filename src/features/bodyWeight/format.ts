import { weightQuantity, weightText } from '@/features/sets/format';
import type { WeightUnit } from '@/lib/units';

const context = (unit: WeightUnit) => ({ unit, signedWeight: false });

/** "80.5" and "kg". */
export const bodyWeightQuantity = (kg: number, unit: WeightUnit) =>
  weightQuantity(kg, context(unit));

/** "80.5 kg". */
export const bodyWeightText = (kg: number, unit: WeightUnit) => weightText(kg, context(unit));
