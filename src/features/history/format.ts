import { t } from '@/i18n';
import { dayText } from '@/i18n/dates';
import { joinDetails } from '@/i18n/labels';
import { dayOf } from '@/lib/calendar';
import { formatElapsed, workoutSeconds, type WorkoutTimes } from '@/lib/duration';
import { formatTimeOfDay, minutesOfDay } from '@/lib/timeOfDay';

/** "Mon, 5 Jan 2026 · 1:05:00". */
export const dayAndDurationText = (times: WorkoutTimes) =>
  joinDetails([dayText(dayOf(times.startedAt)), formatElapsed(workoutSeconds(times))]);

const clockText = (time: number) => formatTimeOfDay(minutesOfDay(time));

/** "Mon, 5 Jan 2026 · 18:00–19:05". */
export const dayAndTimesText = ({ startedAt, endedAt }: WorkoutTimes) =>
  joinDetails([
    dayText(dayOf(startedAt)),
    t('history.timeRange', { start: clockText(startedAt), end: clockText(endedAt) }),
  ]);
