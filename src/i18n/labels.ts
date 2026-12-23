import type { Category, Equipment, ExerciseType, Muscle, SetType } from '@/lib/exerciseCatalog';
import {
  MAX_EXERCISE_NAME_LENGTH,
  MAX_FOLDER_NAME_LENGTH,
  MAX_PLAN_NAME_LENGTH,
  MAX_WORKOUT_NAME_LENGTH,
  type NameError,
} from '@/lib/names';
import type { MuscleGroup } from '@/lib/muscleGroups';
import type { SetLabel } from '@/lib/setLabels';
import type { RelativeDay } from '@/lib/relativeDay';
import type { RelativeTime } from '@/lib/relativeTime';

import { t, tCount, type TranslationKey } from './index';

/** Display names for the catalog vocabulary; every slug has a key in `en.ts`. */
export const muscleLabel = (muscle: Muscle) => t(`muscle.${muscle}`);
export const muscleGroupLabel = (group: MuscleGroup) => t(`muscleGroup.${group}`);
export const equipmentLabel = (equipment: Equipment) => t(`equipment.${equipment}`);
export const categoryLabel = (category: Category) => t(`category.${category}`);
export const exerciseTypeLabel = (type: ExerciseType) => t(`exerciseType.${type}`);
export const exerciseTypeHint = (type: ExerciseType) => t(`exerciseType.${type}.hint`);

/** Joins the parts of a line of details: "a · b". */
export const joinDetails = (parts: readonly string[]) => parts.join(` ${t('common.separator')} `);

/** "Chest, Triceps", or `empty` when there are none. */
export function muscleList(muscles: readonly Muscle[], empty: string): string {
  return muscles.length === 0 ? empty : muscles.map(muscleLabel).join(', ');
}

export const setTypeLabel = (type: SetType) => t(`setType.${type}`);

/** "1", "2" for normal sets, "W", "D", "F" for the others. */
export const setLabelText = (label: SetLabel) =>
  label.kind === 'number' ? String(label.number) : t(`setType.${label.type}.short`);

/** "today", "yesterday", "3 days ago". */
export function relativeDayText(day: RelativeDay): string {
  switch (day.unit) {
    case 'today':
      return t('relative.today');
    case 'yesterday':
      return t('relative.yesterday');
    default:
      return tCount(`relative.${day.unit}`, day.count);
  }
}

/** "just now", "31 min ago", "5 h ago", then as `relativeDayText`. */
export function relativeTimeText(time: RelativeTime): string {
  switch (time.unit) {
    case 'now':
      return t('relative.now');
    case 'minutes':
    case 'hours':
      return t(`relative.${time.unit}`, { count: time.count });
    default:
      return relativeDayText(time);
  }
}

const NAME_RULES = {
  exercise: { required: 'exerciseForm.nameRequired', max: MAX_EXERCISE_NAME_LENGTH },
  plan: { required: 'planEditor.nameRequired', max: MAX_PLAN_NAME_LENGTH },
  folder: { required: 'folder.nameRequired', max: MAX_FOLDER_NAME_LENGTH },
  workout: { required: 'workoutEditor.nameRequired', max: MAX_WORKOUT_NAME_LENGTH },
} as const satisfies Record<string, { required: TranslationKey; max: number }>;

export type NamedThing = keyof typeof NAME_RULES;

/** "Give the plan a name.", "Keep the name under 80 characters." */
export function nameErrorText(error: NameError, thing: NamedThing): string {
  const { required, max } = NAME_RULES[thing];
  return error === 'nameRequired' ? t(required) : t('common.nameTooLong', { max });
}
