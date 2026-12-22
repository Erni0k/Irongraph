import { sql } from 'drizzle-orm';

import type { DataContext } from '../repositories/context';
import type { Exercise } from '../repositories/exercises';
import { workoutExercises, workouts, workoutSets } from '../schema';
import { makeExercise } from './fixtures';

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

const EXERCISES_PER_WORKOUT = 5;
const SETS_PER_EXERCISE = 4;

/** What every synthetic workout adds up to. */
export const SYNTHETIC_TOTALS = {
  volumeKg: EXERCISES_PER_WORKOUT * (SETS_PER_EXERCISE - 1) * 100 * 5,
  workingSets: EXERCISES_PER_WORKOUT * (SETS_PER_EXERCISE - 1),
};

/** A `with` clause for the numbers 0 to `count - 1`, in column `i` of table `name`. */
const numbers = (name: string, count: number) => sql`${sql.identifier(name)}(i) as (
  select 0 union all select i + 1 from ${sql.identifier(name)} where i + 1 < ${count}
)`;

/**
 * Fills the database with finished workouts for performance checks: one a day going back from
 * now, each with the same exercises, a warm-up and working sets of 5 × 100 kg. SQLite makes up
 * the rows itself, which takes a fraction of a second for years of workouts. Returns the
 * exercises, in the order they come up in each workout.
 */
export function seedSyntheticHistory(ctx: DataContext, workoutCount: number): Exercise[] {
  const days = numbers('day', workoutCount);
  const slots = numbers('slot', EXERCISES_PER_WORKOUT);
  const rounds = numbers('round', SETS_PER_EXERCISE);
  const exercises = Array.from({ length: EXERCISES_PER_WORKOUT }, (_, index) =>
    makeExercise(ctx, `Synthetic ${index}`),
  );
  const exerciseIds = exercises.map(({ id }) => id);
  const startedAt = sql`${ctx.now()} - (day.i + 1) * ${DAY}`;
  const endedAt = sql`${startedAt} + ${HOUR}`;

  ctx.db.run(sql`
    with recursive ${days}
    insert into ${workouts} (id, name, status, started_at, ended_at, created_at, updated_at)
    select 'workout-' || day.i, 'Workout ' || day.i, 'finished',
      ${startedAt}, ${endedAt}, ${startedAt}, ${endedAt}
    from day`);
  ctx.db.run(sql`
    with recursive ${days}, ${slots}
    insert into ${workoutExercises} (id, workout_id, exercise_id, position)
    select 'entry-' || day.i || '-' || slot.i, 'workout-' || day.i,
      json_extract(${JSON.stringify(exerciseIds)}, '$[' || slot.i || ']'), slot.i
    from day, slot`);
  ctx.db.run(sql`
    with recursive ${days}, ${slots}, ${rounds}
    insert into ${workoutSets}
      (id, workout_exercise_id, position, set_type, weight_kg, reps, completed_at)
    select 'set-' || day.i || '-' || slot.i || '-' || round.i, 'entry-' || day.i || '-' || slot.i,
      round.i, iif(round.i = 0, 'warmup', 'normal'), 100, 5, ${endedAt}
    from day, slot, round`);
  return exercises;
}
