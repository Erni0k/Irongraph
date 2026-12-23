import { timeAt, type Day } from './calendar';

/** How far back charts can look (SPEC §9). */
export const TIME_RANGES = ['month', 'quarter', 'year', 'all'] as const;
export type TimeRange = (typeof TIME_RANGES)[number];

const RANGE_DAYS: Record<Exclude<TimeRange, 'all'>, number> = {
  month: 30,
  quarter: 91,
  year: 365,
};

/** The first day of the range that ends with `today`. */
export const rangeFirstDay = (range: TimeRange, today: Day): Day =>
  range === 'all' ? -Infinity : today - RANGE_DAYS[range] + 1;

/** When the range that ends with `today` starts (UTC ms). */
export const rangeStart = (range: TimeRange, today: Day): number =>
  range === 'all' ? -Infinity : timeAt(rangeFirstDay(range, today), 0);
