import { timeAt, type Day } from './calendar';

/** How far back charts can look (SPEC §9). */
export const TIME_RANGES = ['month', 'quarter', 'year', 'all'] as const;
export type TimeRange = (typeof TIME_RANGES)[number];

const RANGE_DAYS: Record<Exclude<TimeRange, 'all'>, number> = {
  month: 30,
  quarter: 91,
  year: 365,
};

/** When the range that ends with `today` starts (UTC ms). */
export const rangeStart = (range: TimeRange, today: Day): number =>
  range === 'all' ? -Infinity : timeAt(today - RANGE_DAYS[range] + 1, 0);
