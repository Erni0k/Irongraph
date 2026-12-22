import { t, tCount } from '@/i18n';
import { relativeDayText } from '@/i18n/labels';
import { relativeDay } from '@/lib/relativeDay';

export const exerciseCountText = (count: number) => tCount('plans.exerciseCount', count);

export const folderItemsText = (count: number) =>
  count === 0 ? t('folder.noItems') : tCount('folder.itemCount', count);

/** "Last done 3 days ago", or "Not done yet". */
export const lastDoneText = (lastPerformedAt: number | null, now: number) =>
  lastPerformedAt === null
    ? t('plans.neverDone')
    : t('plans.lastDone', { when: relativeDayText(relativeDay(lastPerformedAt, now)) });
