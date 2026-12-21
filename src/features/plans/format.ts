import { t, tCount } from '@/i18n';
import { relativeDayText } from '@/i18n/labels';
import { formatElapsed } from '@/lib/duration';
import type { ExerciseType } from '@/lib/exerciseCatalog';
import { relativeDay } from '@/lib/relativeDay';
import {
  isSignedWeight,
  targetFields,
  TARGETS,
  type SetTargets,
  type TargetContext,
  type TargetField,
} from '@/lib/setTargets';
import { formatDistance, formatWeight, type WeightUnit } from '@/lib/units';

export const exerciseCountText = (count: number) => tCount('plans.exerciseCount', count);

export const folderItemsText = (count: number) =>
  count === 0 ? t('folder.noItems') : tCount('folder.itemCount', count);

/** "Last done 3 days ago", or "Not done yet". */
export const lastDoneText = (lastPerformedAt: number | null, now: number) =>
  lastPerformedAt === null
    ? t('plans.neverDone')
    : t('plans.lastDone', { when: relativeDayText(relativeDay(lastPerformedAt, now)) });

/** How a stored target reads in lists, per field. */
const TARGET_DISPLAY: Record<TargetField, (value: number, context: TargetContext) => string> = {
  weight: (kg, { unit, signedWeight }) =>
    `${signedWeight && kg > 0 ? '+' : ''}${formatWeight(kg, unit)} ${t(`unit.${unit}`)}`,
  reps: (reps) => tCount('plan.reps', reps),
  duration: formatElapsed,
  distance: (meters) => {
    const distance = formatDistance(meters);
    return `${distance.value} ${t(`unit.${distance.unit}`)}`;
  },
};

/** "100 kg · 5 reps", "+10 kg · 8 reps", "2.5 km · 12:00", or "No targets". */
export function setTargetsText(set: SetTargets, type: ExerciseType, unit: WeightUnit): string {
  const context = { unit, signedWeight: isSignedWeight(type) };
  const parts = targetFields(type).flatMap((field) => {
    const value = set[TARGETS[field].column];
    return value === null ? [] : [TARGET_DISPLAY[field](value, context)];
  });
  return parts.length === 0 ? t('plan.noTargets') : parts.join(` ${t('common.separator')} `);
}

/** Column titles of the set editor, per field: "kg", "+/− kg", "Reps", "Time", "km". */
const TARGET_TITLES: Record<TargetField, (context: TargetContext) => string> = {
  weight: ({ unit, signedWeight }) =>
    t(signedWeight ? 'target.addedWeight' : 'target.weight', { unit: t(`unit.${unit}`) }),
  reps: () => t('target.reps'),
  duration: () => t('target.duration'),
  distance: () => t('unit.km'),
};

export const targetTitle = (field: TargetField, context: TargetContext) =>
  TARGET_TITLES[field](context);
