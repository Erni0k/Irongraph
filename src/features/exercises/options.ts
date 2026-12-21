import { t } from '@/i18n';
import { equipmentLabel, exerciseTypeHint, exerciseTypeLabel, muscleLabel } from '@/i18n/labels';
import {
  EQUIPMENT,
  EXERCISE_TYPES,
  MUSCLES,
  type Equipment,
  type ExerciseType,
  type Muscle,
} from '@/lib/exerciseCatalog';
import type { SelectOption } from '@/ui';

/** Sheet options for the catalog vocabulary, with display names. */
export const muscleOptions: SelectOption<Muscle>[] = MUSCLES.map((value) => ({
  value,
  label: muscleLabel(value),
}));

export const equipmentOptions: SelectOption<Equipment>[] = EQUIPMENT.map((value) => ({
  value,
  label: equipmentLabel(value),
}));

export const exerciseTypeOptions: SelectOption<ExerciseType>[] = EXERCISE_TYPES.map((value) => ({
  value,
  label: exerciseTypeLabel(value),
  hint: exerciseTypeHint(value),
}));

/** Equipment for a custom exercise, which may have none. */
export const optionalEquipmentOptions: SelectOption<Equipment | null>[] = [
  { value: null, label: t('exercise.none') },
  ...equipmentOptions,
];
