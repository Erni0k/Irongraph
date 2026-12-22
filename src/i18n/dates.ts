import { DAYS_PER_WEEK, dayToUtcDate, firstDayOf, type Day, type Month } from '@/lib/calendar';

/** Decides the order and the names of days and months in dates. */
const DATE_LOCALE = 'en-GB';

// Days are formatted from their midnight in UTC, so the phone's time zone never shifts them.
// The formatters are shared because creating one is slow.
const formatter = (options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(DATE_LOCALE, { ...options, timeZone: 'UTC' });

const SHORT = formatter({ weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
const FULL = formatter({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const MONTH = formatter({ month: 'long', year: 'numeric' });
const WEEKDAY = formatter({ weekday: 'short' });

/** "Mon, 5 Jan 2026". */
export const dayText = (day: Day): string => SHORT.format(dayToUtcDate(day));

/** "Monday, 5 January 2026", to be read aloud. */
export const fullDayText = (day: Day): string => FULL.format(dayToUtcDate(day));

/** "January 2026". */
export const monthText = (month: Month): string => MONTH.format(dayToUtcDate(firstDayOf(month)));

/** Monday, 5 January 1970; any Monday would do. */
const A_MONDAY: Day = 4;

/** "Mon" to "Sun", in the order of `monthGrid`. */
export const WEEKDAY_NAMES: readonly string[] = Array.from({ length: DAYS_PER_WEEK }, (_, index) =>
  WEEKDAY.format(dayToUtcDate(A_MONDAY + index)),
);
