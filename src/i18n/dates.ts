import {
  DAYS_PER_WEEK,
  dayOf,
  dayToUtcDate,
  firstDayOf,
  mondayOf,
  type Day,
  type Month,
  type Week,
} from '@/lib/calendar';
import { formatTimeOfDay, minutesOfDay } from '@/lib/timeOfDay';

import { t } from './index';
import { joinDetails } from './labels';

/** Decides the order and the names of days and months in dates. */
const DATE_LOCALE = 'en-GB';

// Days are formatted from their midnight in UTC, so the phone's time zone never shifts them.
// The formatters are shared because creating one is slow.
const formatter = (options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(DATE_LOCALE, { ...options, timeZone: 'UTC' });

const SHORT = formatter({ weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
const FULL = formatter({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const DAY_MONTH = formatter({ day: 'numeric', month: 'short' });
const DAY_MONTH_YEAR = formatter({ day: 'numeric', month: 'short', year: 'numeric' });
const MONTH = formatter({ month: 'long', year: 'numeric' });
const MONTH_NAME = formatter({ month: 'long' });
const WEEKDAY = formatter({ weekday: 'short' });

/** "Mon, 5 Jan 2026". */
export const dayText = (day: Day): string => SHORT.format(dayToUtcDate(day));

/** "18:05", the local time of day at `time` (UTC ms). */
export const clockText = (time: number): string => formatTimeOfDay(minutesOfDay(time));

/** "Mon, 5 Jan 2026 · 18:05", in local time. */
export const momentText = (time: number): string =>
  joinDetails([dayText(dayOf(time)), clockText(time)]);

/** "Monday, 5 January 2026", to be read aloud. */
export const fullDayText = (day: Day): string => FULL.format(dayToUtcDate(day));

/** "January 2026". */
export const monthText = (month: Month): string => MONTH.format(dayToUtcDate(firstDayOf(month)));

/** "January". */
export const monthName = (month: Month): string =>
  MONTH_NAME.format(dayToUtcDate(firstDayOf(month)));

/** "29 Dec – 4 Jan 2026", from Monday to Sunday. */
export const weekText = (week: Week): string =>
  t('common.dateRange', {
    start: DAY_MONTH.format(dayToUtcDate(mondayOf(week))),
    end: DAY_MONTH_YEAR.format(dayToUtcDate(mondayOf(week + 1) - 1)),
  });

/** "Mon" to "Sun", in the order of `monthGrid`. */
export const WEEKDAY_NAMES: readonly string[] = Array.from({ length: DAYS_PER_WEEK }, (_, index) =>
  WEEKDAY.format(dayToUtcDate(mondayOf(0) + index)),
);
