import type { ExerciseType } from './exerciseCatalog';
import { highest, repRecords, setBests, volumeOrNull, type SetBests } from './records';
import type { E1rmFormula } from './settings';
import type { SetValues } from './workoutContent';
import { isWorkingSet, liftsOf, liftVolumeKg, type Lift } from './workoutStats';

/** What an exercise is charted by, one value per workout (SPEC §9). */
export const SESSION_METRICS = [
  'heaviest_weight',
  'e1rm',
  'set_volume',
  'session_volume',
  'total_reps',
] as const;
export type SessionMetric = (typeof SESSION_METRICS)[number];

/** An exercise in one workout, by each metric, in kilograms or reps; null without a value. */
export type Session = SetBests & {
  startedAt: number;
  session_volume: number | null;
  total_reps: number;
};

export type ExerciseRecords = SetBests & { session_volume: number | null };

export type ExerciseStats = {
  /** Workouts with a working set of the exercise, oldest first. */
  sessions: Session[];
  records: ExerciseRecords;
  /** See `repRecords`. */
  repRecords: (number | null)[];
};

/** The sets of an exercise at one place in a finished workout. */
type Occurrence = {
  workoutId: string;
  startedAt: number;
  sets: readonly Pick<SetValues, 'setType' | 'completedAt' | 'weightKg' | 'reps'>[];
};

const sum = (values: readonly number[]) => values.reduce((total, value) => total + value, 0);

const sessionOf = (startedAt: number, lifts: readonly Lift[], formula: E1rmFormula): Session => ({
  startedAt,
  ...setBests(lifts, formula),
  session_volume: volumeOrNull(sum(lifts.map(liftVolumeKg))),
  total_reps: sum(lifts.map((lift) => lift.reps)),
});

/** Records and charts of an exercise from its whole history, in any order. */
export function exerciseStats(
  history: readonly Occurrence[],
  type: ExerciseType,
  formula: E1rmFormula,
): ExerciseStats {
  // An exercise can come up more than once in a workout; that is still one session.
  const workouts = new Map<string, { startedAt: number; lifts: Lift[] }>();
  for (const { workoutId, startedAt, sets } of history) {
    const lifts = liftsOf(type, sets.filter(isWorkingSet));
    const workout = workouts.get(workoutId);
    if (workout !== undefined) {
      workout.lifts.push(...lifts);
    } else {
      workouts.set(workoutId, { startedAt, lifts });
    }
  }
  const logged = [...workouts.values()]
    .filter(({ lifts }) => lifts.length > 0)
    .sort((a, b) => a.startedAt - b.startedAt);
  const sessions = logged.map(({ startedAt, lifts }) => sessionOf(startedAt, lifts, formula));
  const allLifts = logged.flatMap(({ lifts }) => lifts);
  return {
    sessions,
    records: {
      ...setBests(allLifts, formula),
      session_volume: highest(sessions.map((session) => session.session_volume)),
    },
    repRecords: repRecords(allLifts),
  };
}

export type SeriesPoint = { time: number; value: number };

/** One metric over time, oldest first, from `since` (UTC ms) on. */
export const metricSeries = (
  sessions: readonly Session[],
  metric: SessionMetric,
  since: number,
): SeriesPoint[] =>
  sessions.flatMap(({ startedAt, [metric]: value }) =>
    value !== null && startedAt >= since ? [{ time: startedAt, value }] : [],
  );
