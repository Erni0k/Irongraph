import { t, tCount } from '@/i18n';
import { muscleLabel } from '@/i18n/labels';
import { trainedMuscles, type MuscleSets } from '@/lib/muscleStats';
import { formatDecimal } from '@/lib/units';

/** Halves come from assisting muscles: "12", "7.5". */
export const setsNumber = (sets: number) => formatDecimal(sets, 1);

/** "Chest 12 sets, Triceps 1 set", most trained first, to be read aloud. */
export function muscleSetsText(sets: MuscleSets): string {
  const trained = trainedMuscles(sets);
  return trained.length === 0
    ? t('stats.noSets')
    : trained
        .map((muscle) => `${muscleLabel(muscle)} ${tCount('set.count', sets[muscle])}`)
        .join(', ');
}
