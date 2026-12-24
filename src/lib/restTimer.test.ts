import {
  adjustRest,
  moveRestEnd,
  parseRestTimer,
  remainingRestSeconds,
  resolveRestSeconds,
  restFor,
  restProgress,
  startRest,
  type RestTimer,
} from './restTimer';
import { newSet, type LoggedSet } from './workoutContent';

const rest: RestTimer = { setId: 'a1', startedAt: 10_000, endsAt: 100_000 };

describe('rest timer', () => {
  it('takes the rest from the plan, the exercise, then settings', () => {
    expect(resolveRestSeconds({ plan: 60, exercise: 120, settings: 90 })).toBe(60);
    expect(resolveRestSeconds({ plan: 0, exercise: 120, settings: 90 })).toBe(0);
    expect(resolveRestSeconds({ plan: null, exercise: 120, settings: 90 })).toBe(120);
    expect(resolveRestSeconds({ plan: null, exercise: null, settings: 90 })).toBe(90);
  });

  it('starts now, and not at all for a rest of zero', () => {
    expect(startRest('a1', 90, 10_000)).toEqual(rest);
    expect(startRest('a1', 0, 10_000)).toBeNull();
  });

  it('counts down, rounding up, and stops at zero', () => {
    expect(remainingRestSeconds(rest, 10_000)).toBe(90);
    expect(remainingRestSeconds(rest, 99_001)).toBe(1);
    expect(remainingRestSeconds(rest, 100_000)).toBe(0);
    expect(remainingRestSeconds(rest, 200_000)).toBe(0);
  });

  it('is adjusted at its end, and is over once nothing is left', () => {
    expect(adjustRest(rest, 15, 50_000)).toEqual({ ...rest, endsAt: 115_000 });
    expect(adjustRest(rest, -15, 50_000)).toEqual({ ...rest, endsAt: 85_000 });
    expect(adjustRest(rest, -15, 90_000)).toBeNull();
  });

  it('takes over a new end, but not one meant for another rest', () => {
    const moved = { startedAt: 10_000, endsAt: 115_000 };
    expect(moveRestEnd(rest, moved, 50_000)).toEqual({ ...rest, endsAt: 115_000 });
    expect(moveRestEnd(rest, { ...moved, startedAt: 9_000 }, 50_000)).toBe(rest);
    expect(moveRestEnd(null, moved, 50_000)).toBeNull();
  });

  it('is gone when skipped outside the app, but not when it just ran out', () => {
    expect(moveRestEnd(rest, { startedAt: 10_000, endsAt: 50_000 }, 50_000)).toBeNull();
    expect(moveRestEnd(rest, { startedAt: 10_000, endsAt: 100_000 }, 200_000)).toBe(rest);
  });

  it('lasts only while the set that started it is done', () => {
    const content = (...sets: LoggedSet[]) => [
      { id: 'e1', exerciseId: 'squat', supersetGroup: null, restSeconds: null, note: null, sets },
    ];
    const done = newSet('a1', { completedAt: 10_000 });
    expect(restFor(content(newSet('a0'), done), rest)).toBe(rest);
    expect(restFor(content(newSet('a1')), rest)).toBeNull();
    expect(restFor(content(newSet('a0', { completedAt: 1 })), rest)).toBeNull();
    expect(restFor(content(done), null)).toBeNull();
  });

  it('reports the fraction left', () => {
    expect(restProgress(rest, 10_000)).toBe(1);
    expect(restProgress(rest, 55_000)).toBe(0.5);
    expect(restProgress(rest, 200_000)).toBe(0);
  });

  it('survives storage and ignores unreadable values', () => {
    expect(parseRestTimer(JSON.stringify(rest))).toEqual(rest);
    for (const text of [null, 'null', '{', '[]', '{"setId":"a1"}', '{"setId":1,"endsAt":2}']) {
      expect(parseRestTimer(text)).toBeNull();
    }
  });
});
