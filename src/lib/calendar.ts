const DAY_MS = 24 * 60 * 60 * 1000;
export const DAYS_PER_WEEK = 7;
/** Rows in a month grid: enough for every month, so all of them are equally tall. */
export const WEEKS_PER_GRID = 6;

/**
 * A calendar day as the number of days since 1 January 1970. Time zones matter only where a
 * day meets a point in time, in `dayOf` and `timeAt`; all other day maths is plain arithmetic.
 */
export type Day = number;

/** A calendar month as the number of months since January of the year 0. */
export type Month = number;

/** A week from Monday to Sunday as the number of weeks since the one with 1 January 1970. */
export type Week = number;

/** The day it was in the local time zone at `time` (UTC ms). */
export function dayOf(time: number): Day {
  const date = new Date(time);
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY_MS;
}

/** The point in time (UTC ms) of a local time of day, given in minutes after midnight. */
export function timeAt(day: Day, minutes: number): number {
  const date = dayToUtcDate(day);
  return new Date(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate(),
    0,
    minutes,
  ).getTime();
}

/** Midnight UTC of the day, for formatting it with the time zone set to UTC. */
export const dayToUtcDate = (day: Day): Date => new Date(day * DAY_MS);

export function monthOf(day: Day): Month {
  const date = dayToUtcDate(day);
  return date.getUTCFullYear() * 12 + date.getUTCMonth();
}

export const firstDayOf = (month: Month): Day =>
  Date.UTC(Math.floor(month / 12), month % 12, 1) / DAY_MS;

/** 1 January 1970 was a Thursday, so its week started three days earlier. */
const FIRST_MONDAY: Day = -3;

export const weekOf = (day: Day): Week => Math.floor((day - FIRST_MONDAY) / DAYS_PER_WEEK);

export const mondayOf = (week: Week): Day => FIRST_MONDAY + week * DAYS_PER_WEEK;

/** The days of a month in weeks from Monday to Sunday; null outside the month. */
export function monthGrid(month: Month): (Day | null)[][] {
  const first = firstDayOf(month);
  const next = firstDayOf(month + 1);
  const start = mondayOf(weekOf(first));
  return Array.from({ length: WEEKS_PER_GRID }, (_, week) =>
    Array.from({ length: DAYS_PER_WEEK }, (__, weekday) => {
      const day = start + week * DAYS_PER_WEEK + weekday;
      return day >= first && day < next ? day : null;
    }),
  );
}

/** For each day, the index of the first of `times` that falls on it. */
export function firstIndexByDay(times: readonly number[]): Map<Day, number> {
  const indexes = new Map<Day, number>();
  times.forEach((time, index) => {
    const day = dayOf(time);
    if (!indexes.has(day)) {
      indexes.set(day, index);
    }
  });
  return indexes;
}
