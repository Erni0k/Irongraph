import { pad2 } from './duration';

// Times of day are minutes after local midnight, shown and typed on a 24-hour clock.

/** The local time of day at `time` (UTC ms). */
export function minutesOfDay(time: number): number {
  const date = new Date(time);
  return date.getHours() * 60 + date.getMinutes();
}

/** `18:05`, `07:30`. */
export const formatTimeOfDay = (minutes: number): string =>
  `${pad2(Math.floor(minutes / 60))}:${pad2(minutes % 60)}`;

/**
 * Puts the colon into a time typed on a digits-only keyboard: `1830` → `18:30`. A first digit
 * that cannot start a two-digit hour is the hour itself: `930` → `9:30`.
 */
export function maskTimeInput(text: string): string {
  const digits = text.replace(/\D/g, '');
  const hourLength = Number(digits[0]) > 2 ? 1 : 2;
  const hour = digits.slice(0, hourLength);
  const minutes = digits.slice(hourLength, hourLength + 2);
  return minutes === '' ? hour : `${hour}:${minutes}`;
}

/** Minutes after midnight for a complete time such as `9:30`, or null when it is not one. */
export function parseTimeInput(text: string): number | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(text.trim());
  if (match === null) {
    return null;
  }
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  return hours < 24 && minutes < 60 ? hours * 60 + minutes : null;
}
