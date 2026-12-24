import { isNumber, isRecord, isText, parseJson } from './guards';
import { isDone, type WorkoutContent } from './workoutContent';

/** From when to when a rest lasts, in UTC ms. */
export type Rest = { startedAt: number; endsAt: number };

/**
 * A running rest. It holds points in time, not a ticking counter: whoever shows it derives the
 * remaining time from the clock, so it stays right in the background and after a restart, and
 * an alarm can be set for `endsAt` directly. A rest that is over is simply one in the past.
 */
export type RestTimer = Rest & {
  /** The set that started it; the rest lasts only while that set is done (see `restFor`). */
  setId: string;
};

/** One tap on "+15s" or "−15s". */
export const REST_STEP_SECONDS = 15;

/** Rest after a set: the plan's, else the exercise's, else the settings default (SPEC §6). */
export function resolveRestSeconds(rests: {
  plan: number | null;
  exercise: number | null;
  settings: number;
}): number {
  return rests.plan ?? rests.exercise ?? rests.settings;
}

/** A rest starting now, or null when the rest is zero: no timer. */
export function startRest(setId: string, seconds: number, now: number): RestTimer | null {
  return seconds > 0 ? { setId, startedAt: now, endsAt: now + seconds * 1000 } : null;
}

/** The rest with another end; null when that is no longer ahead, so nothing is left of it. */
const withEnd = (rest: RestTimer, endsAt: number, now: number): RestTimer | null =>
  endsAt > now ? { ...rest, endsAt } : null;

/**
 * The rest with an end set outside the app, unless that was for another rest; `startedAt` tells
 * them apart. An end that is no longer ahead means the rest was skipped or cut short.
 */
export function moveRestEnd(rest: RestTimer | null, moved: Rest, now: number): RestTimer | null {
  if (rest === null || rest.startedAt !== moved.startedAt || rest.endsAt === moved.endsAt) {
    return rest;
  }
  return withEnd(rest, moved.endsAt, now);
}

/** The rest made longer, or shorter by a negative number; null when that ends it. */
export const adjustRest = (rest: RestTimer, seconds: number, now: number): RestTimer | null =>
  withEnd(rest, rest.endsAt + seconds * 1000, now);

/** The rest, unless the set that started it was unticked or removed. */
export function restFor(content: WorkoutContent, rest: RestTimer | null): RestTimer | null {
  const done = content.some(({ sets }) =>
    sets.some((set) => set.id === rest?.setId && isDone(set)),
  );
  return done ? rest : null;
}

/** Whole seconds left, rounded up so the countdown shows 0:01 until the very end. */
export function remainingRestSeconds(rest: RestTimer, now: number): number {
  return Math.max(0, Math.ceil((rest.endsAt - now) / 1000));
}

/** The fraction of the rest that is left, from 1 down to 0. */
export function restProgress(rest: RestTimer, now: number): number {
  const left = (rest.endsAt - now) / (rest.endsAt - rest.startedAt);
  return Math.min(Math.max(left, 0), 1);
}

/** Reads a stored rest; anything unreadable counts as no rest. */
export function parseRestTimer(text: string | null): RestTimer | null {
  const value = parseJson(text ?? 'null');
  if (
    !isRecord(value) ||
    !isText(value.setId) ||
    !isNumber(value.startedAt) ||
    !isNumber(value.endsAt)
  ) {
    return null;
  }
  return { setId: value.setId, startedAt: value.startedAt, endsAt: value.endsAt };
}
