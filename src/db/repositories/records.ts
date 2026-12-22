import { and, eq, isNull, lt, sql } from 'drizzle-orm';

import { newRecords, type NewRecord } from '@/lib/records';
import type { E1rmFormula } from '@/lib/settings';
import type { LoggedSet, WorkoutContent } from '@/lib/workoutContent';
import { isWorkingSet, liftsOf, type Lift } from '@/lib/workoutStats';

import type { Db } from '../database';
import { workoutExercises, workouts, workoutSets } from '../schema';
import type { Exercise } from './exercises';
import { workingSets, type WorkoutDetail } from './workouts';

type LiftedExercise = Pick<Exercise, 'id' | 'type'>;

/**
 * The lifts of an exercise to beat in a workout started at `startedAt`: from every earlier
 * finished workout, the heaviest for each number of reps. Any other set is no better at
 * anything than the one it is left out for, so SQLite can drop years of them.
 */
export function listTopLifts(db: Db, { id, type }: LiftedExercise, startedAt: number): Lift[] {
  const { weightKg, reps } = workoutSets;
  const sets = db
    .select({ reps, weightKg: sql<number | null>`max(${weightKg})` })
    .from(workoutExercises)
    .innerJoin(workouts, eq(workouts.id, workoutExercises.workoutId))
    .innerJoin(workoutSets, eq(workoutSets.workoutExerciseId, workoutExercises.id))
    .where(
      and(
        eq(workoutExercises.exerciseId, id),
        eq(workouts.status, 'finished'),
        lt(workouts.startedAt, startedAt),
        workingSets,
      ),
    )
    // Sets without a weight stay apart: for body-weight exercises they beat assisted ones.
    .groupBy(reps, isNull(weightKg))
    .all();
  return liftsOf(type, sets);
}

/** The working sets of an exercise wherever it comes up in a workout, in order. */
const workingSetsOf = (workout: { exercises: WorkoutContent }, exerciseId: string) =>
  workout.exercises
    .filter((entry) => entry.exerciseId === exerciseId)
    .flatMap((entry) => entry.sets.filter(isWorkingSet));

/**
 * The records a set of the workout in progress broke when it was ticked off: it has to beat
 * earlier workouts and every other set done in this one (SPEC §9).
 */
export function listSetRecords(
  db: Db,
  workout: { startedAt: number; exercises: WorkoutContent },
  exercise: LiftedExercise,
  setId: string,
  formula: E1rmFormula,
): NewRecord[] {
  const sets = workingSetsOf(workout, exercise.id);
  const liftsWhere = (matches: (set: LoggedSet) => boolean) =>
    liftsOf(exercise.type, sets.filter(matches));
  return newRecords(
    [...listTopLifts(db, exercise, workout.startedAt), ...liftsWhere((set) => set.id !== setId)],
    liftsWhere((set) => set.id === setId),
    formula,
  );
}

/** An exercise of a workout and the records broken there. */
export type BrokenRecords = { exercise: Exercise; records: NewRecord[] };

/** The records a finished workout broke at its time, for each exercise that has any. */
export function listWorkoutRecords(
  db: Db,
  workout: Pick<WorkoutDetail, 'startedAt' | 'exercises'>,
  formula: E1rmFormula,
): BrokenRecords[] {
  // An exercise can come up more than once in a workout.
  const exercises = [
    ...new Map(workout.exercises.map(({ exercise }) => [exercise.id, exercise])).values(),
  ];
  return exercises
    .map((exercise) => ({
      exercise,
      records: newRecords(
        listTopLifts(db, exercise, workout.startedAt),
        liftsOf(exercise.type, workingSetsOf(workout, exercise.id)),
        formula,
      ),
    }))
    .filter(({ records }) => records.length > 0);
}
