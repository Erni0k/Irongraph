import { exerciseStats, metricSeries } from './exerciseStats';
import type { SetValues } from './workoutContent';
import { newSet } from './workoutContent';

const DAY = 24 * 60 * 60 * 1000;

const done = (weightKg: number | null, reps: number, values: Partial<SetValues> = {}) =>
  newSet('set', { weightKg, reps, completedAt: 1, ...values });

/** One place of the exercise in the workout of a day. */
const on = (day: number, ...sets: SetValues[]) => ({
  workoutId: `workout-${day}`,
  startedAt: day * DAY,
  sets,
});

describe('exerciseStats', () => {
  it('sums up each workout and takes the records from all of them', () => {
    const history = [on(2, done(90, 10), done(90, 9)), on(1, done(100, 5), done(100, 5))];
    expect(exerciseStats(history, 'weight_reps', 'brzycki')).toMatchObject({
      sessions: [
        {
          startedAt: DAY,
          heaviest_weight: 100,
          e1rm: 112.5,
          set_volume: 500,
          session_volume: 1000,
          total_reps: 10,
        },
        {
          startedAt: 2 * DAY,
          heaviest_weight: 90,
          e1rm: 120,
          set_volume: 900,
          session_volume: 1710,
          total_reps: 19,
        },
      ],
      records: {
        heaviest_weight: 100,
        e1rm: 120,
        set_volume: 900,
        session_volume: 1710,
        most_reps: 10,
      },
      repRecords: [100, 100, 100, 100, 100, 90, 90, 90, 90, 90, null, null],
    });
  });

  it('leaves out warm-ups, open sets and workouts without anything else', () => {
    const history = [
      on(3, done(150, 1, { setType: 'warmup' })),
      on(2, done(150, 1, { completedAt: null }), done(80, 5, { setType: 'failure' })),
      on(1, done(150, 1, { setType: 'warmup' }), done(100, 5, { setType: 'drop' })),
    ];
    const { sessions, records } = exerciseStats(history, 'weight_reps', 'epley');
    expect(sessions.map((session) => session.heaviest_weight)).toEqual([100, 80]);
    expect(records).toMatchObject({ heaviest_weight: 100, session_volume: 500 });
  });

  it('counts an exercise that comes up twice in a workout as one session', () => {
    const { sessions, records } = exerciseStats(
      [on(1, done(100, 5)), on(1, done(80, 10))],
      'weight_reps',
      'epley',
    );
    expect(sessions).toHaveLength(1);
    expect(records).toMatchObject({ session_volume: 1300, set_volume: 800 });
  });

  it('gives body-weight sets volume and an e1RM only for added load', () => {
    const { sessions } = exerciseStats(
      [on(1, done(-20, 8)), on(2, done(null, 8)), on(3, done(10, 6), done(null, 8))],
      'bodyweight_reps',
      'epley',
    );
    expect(sessions).toMatchObject([
      { heaviest_weight: -20, e1rm: null, session_volume: null, total_reps: 8 },
      { heaviest_weight: 0, e1rm: null, session_volume: null, total_reps: 8 },
      { heaviest_weight: 10, e1rm: 12, session_volume: 60, total_reps: 14 },
    ]);
  });

  it('is empty for exercises measured by time', () => {
    const history = [on(1, newSet('plank', { durationS: 60, completedAt: 1 }))];
    const { sessions, records } = exerciseStats(history, 'duration', 'epley');
    expect(sessions).toEqual([]);
    expect(new Set(Object.values(records))).toEqual(new Set([null]));
  });
});

describe('metricSeries', () => {
  const { sessions } = exerciseStats(
    [on(3, done(20, 5)), on(2, done(null, 9)), on(1, done(10, 5))],
    'bodyweight_reps',
    'epley',
  );

  it('has a point for each workout with a value, oldest first', () => {
    expect(metricSeries(sessions, 'set_volume', -Infinity)).toEqual([
      { time: DAY, value: 50 },
      { time: 3 * DAY, value: 100 },
    ]);
  });

  it('starts at the given time', () => {
    expect(metricSeries(sessions, 'total_reps', 2 * DAY)).toEqual([
      { time: 2 * DAY, value: 9 },
      { time: 3 * DAY, value: 5 },
    ]);
  });
});
