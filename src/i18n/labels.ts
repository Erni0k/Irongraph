import type { Category, Equipment, ExerciseType, Muscle } from '@/lib/exerciseCatalog';

import { t } from './index';

/** Display names for the catalog vocabulary; every slug has a key in `en.ts`. */
export const muscleLabel = (muscle: Muscle) => t(`muscle.${muscle}`);
export const equipmentLabel = (equipment: Equipment) => t(`equipment.${equipment}`);
export const categoryLabel = (category: Category) => t(`category.${category}`);
export const exerciseTypeLabel = (type: ExerciseType) => t(`exerciseType.${type}`);
export const exerciseTypeHint = (type: ExerciseType) => t(`exerciseType.${type}.hint`);

/** "Chest, Triceps", or `empty` when there are none. */
export function muscleList(muscles: readonly Muscle[], empty: string): string {
  return muscles.length === 0 ? empty : muscles.map(muscleLabel).join(', ');
}
