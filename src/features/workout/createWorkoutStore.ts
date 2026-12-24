import { createStore, type StoreApi } from 'zustand/vanilla';

import { META_KEYS, getMeta, setMeta } from '@/db/repositories/appMeta';
import { workoutContent } from '@/db/repositories/contentMapping';
import { inTransaction, type DataContext } from '@/db/repositories/context';
import type { Exercise } from '@/db/repositories/exercises';
import { listSetRecords } from '@/db/repositories/records';
import { getSettings } from '@/db/repositories/settings';
import {
  deleteWorkout,
  finishWorkout,
  getActiveWorkout,
  getWorkoutDetail,
  saveWorkoutContent,
  startWorkout,
  updateWorkout,
  type Workout,
} from '@/db/repositories/workouts';
import { finishedContent, type OpenSets } from '@/lib/finishWorkout';
import type { NewRecord } from '@/lib/records';
import {
  adjustRest,
  moveRestEnd,
  parseRestTimer,
  resolveRestSeconds,
  restFor,
  startRest,
  type Rest,
  type RestTimer,
} from '@/lib/restTimer';
import { completeSets } from '@/lib/setLogging';
import type { MeasureField } from '@/lib/setFields';
import { restFollows } from '@/lib/setOrder';
import {
  findSet,
  isDone,
  updateSet,
  type LoggedExercise,
  type WorkoutContent,
} from '@/lib/workoutContent';

import { exerciseOf, loggingContext } from './exerciseReads';

export type ActiveWorkout = Pick<Workout, 'id' | 'planId' | 'name' | 'startedAt' | 'note'> & {
  exercises: WorkoutContent;
};

export type WorkoutState = {
  /** The workout in progress, or null. */
  workout: ActiveWorkout | null;
  /** The latest rest; it may be over already (see `RestTimer`). */
  rest: RestTimer | null;
};

/** A set ticked off with the records it broke, or the first field that still needs a value. */
export type TickResult =
  { done: true; records: NewRecord[] } | { done: false; missing: MeasureField };

export type WorkoutActions = {
  /** Loads the workout in progress from the database, on app start and after a restore. */
  resume: () => void;
  /** Starts a workout, empty or from a plan. Throws while another one is in progress. */
  start: (input: { name: string; planId: string | null }) => void;
  /**
   * Changes exercises and sets with a function of `workoutContent` or `exerciseOrder`. Cancels
   * the rest if the set that started it is gone or no longer done.
   */
  edit: (update: (content: WorkoutContent) => WorkoutContent) => void;
  /**
   * Ticks a set off, taking empty values from the previous result, and starts the rest if one
   * follows. Changes nothing while a required value is missing; the result tells which. Null
   * when there is no such open set: a second tap on the notification's button must not start
   * the rest again. The app calls it through `tickSet`, which adds the sound.
   */
  completeSet: (setId: string) => TickResult | null;
  /** Unticks a set and cancels the rest it started. */
  reopenSet: (setId: string) => void;
  setNote: (note: string) => void;
  /** Makes the rest longer, or shorter by a negative number, which may end it. */
  adjustRest: (seconds: number) => void;
  skipRest: () => void;
  /** Takes over a rest changed from the notification; ignores any other rest. */
  moveRestEnd: (moved: Rest) => void;
  /**
   * Ends the workout and returns its id, or returns null, changing nothing, when no done set
   * would be left to keep.
   */
  finish: (openSets: OpenSets) => string | null;
  /** Deletes the workout in progress. */
  discard: () => void;
};

export type WorkoutStore = StoreApi<WorkoutState & WorkoutActions>;

const IDLE: WorkoutState = { workout: null, rest: null };

const saveRest = (ctx: DataContext, rest: RestTimer | null) =>
  setMeta(ctx.db, META_KEYS.restTimer, JSON.stringify(rest));

function readActiveWorkout({ db }: DataContext): ActiveWorkout | null {
  const active = getActiveWorkout(db);
  const detail = active === null ? null : getWorkoutDetail(db, active.id);
  if (detail === null) {
    return null;
  }
  const { id, planId, name, startedAt, note } = detail;
  return { id, planId, name, startedAt, note, exercises: workoutContent(detail) };
}

/**
 * The live workout and its rest timer. Every action writes to SQLite before it changes the
 * state, so whatever is on screen survives the app being killed. The database context is a
 * parameter to let tests run the store against SQLite in Node.
 *
 * Actions that need a workout do nothing without one: a late tap may arrive after it ended.
 */
export function createWorkoutStore(ctx: DataContext): WorkoutStore {
  return createStore((set, get) => {
    /** Saves new content, and the rest if it changed or lost its set, then shows both. */
    const commit = (
      workout: ActiveWorkout,
      exercises: WorkoutContent,
      nextRest: RestTimer | null = get().rest,
    ) => {
      const rest = restFor(exercises, nextRest);
      inTransaction(ctx, (tx) => {
        saveWorkoutContent(tx, workout.id, workout.exercises, exercises);
        if (rest !== get().rest) {
          saveRest(tx, rest);
        }
      });
      set({ workout: { ...workout, exercises }, rest });
    };

    const changeRest = (rest: RestTimer | null) => {
      saveRest(ctx, rest);
      set({ rest });
    };

    const newRest = (entry: LoggedExercise, exercise: Exercise, setId: string) => {
      const seconds = resolveRestSeconds({
        plan: entry.restSeconds,
        exercise: exercise.restSeconds,
        settings: getSettings(ctx.db).defaultRestSeconds,
      });
      return startRest(setId, seconds, ctx.now());
    };

    return {
      ...IDLE,

      resume: () => {
        const workout = readActiveWorkout(ctx);
        const rest = parseRestTimer(getMeta(ctx.db, META_KEYS.restTimer));
        set(workout === null ? IDLE : { workout, rest: restFor(workout.exercises, rest) });
      },

      start: (input) => {
        inTransaction(ctx, (tx) => {
          startWorkout(tx, input);
          saveRest(tx, null);
        });
        set({ workout: readActiveWorkout(ctx), rest: null });
      },

      edit: (update) => {
        const { workout } = get();
        if (workout !== null) {
          commit(workout, update(workout.exercises));
        }
      },

      completeSet: (setId) => {
        const { workout } = get();
        if (workout === null) {
          return null;
        }
        const found = findSet(workout.exercises, setId);
        if (found === null || isDone(found.set)) {
          return null;
        }
        const { entry, index } = found;
        const exercise = exerciseOf(ctx.db, entry);
        const context = loggingContext(ctx.db, exercise);
        const completion = completeSets(entry.sets, context, ctx.now())[index]!;
        if (!completion.done) {
          return completion;
        }
        const exercises = updateSet(workout.exercises, setId, completion.set);
        const rest = restFollows(exercises, setId) ? newRest(entry, exercise, setId) : null;
        commit(workout, exercises, rest);
        const { e1rmFormula } = getSettings(ctx.db);
        const ticked = { startedAt: workout.startedAt, exercises };
        return {
          done: true,
          records: listSetRecords(ctx.db, ticked, exercise, setId, e1rmFormula),
        };
      },

      reopenSet: (setId) =>
        get().edit((content) => updateSet(content, setId, { completedAt: null })),

      setNote: (text) => {
        const { workout } = get();
        if (workout !== null) {
          const note = text.trim() === '' ? null : text;
          updateWorkout(ctx, workout.id, { note });
          set({ workout: { ...workout, note } });
        }
      },

      adjustRest: (seconds) => {
        const { rest } = get();
        if (rest !== null) {
          changeRest(adjustRest(rest, seconds, ctx.now()));
        }
      },

      skipRest: () => changeRest(null),

      moveRestEnd: (moved) => {
        const { rest } = get();
        const next = moveRestEnd(rest, moved, ctx.now());
        if (next !== rest) {
          changeRest(next);
        }
      },

      finish: (openSets) => {
        const { workout } = get();
        if (workout === null) {
          return null;
        }
        const exercises = finishedContent(
          workout.exercises,
          openSets,
          (entry) => loggingContext(ctx.db, exerciseOf(ctx.db, entry)),
          ctx.now(),
        );
        if (exercises.length === 0) {
          return null;
        }
        inTransaction(ctx, (tx) => {
          saveWorkoutContent(tx, workout.id, workout.exercises, exercises);
          finishWorkout(tx, workout.id);
          saveRest(tx, null);
        });
        set(IDLE);
        return workout.id;
      },

      discard: () => {
        const { workout } = get();
        if (workout !== null) {
          inTransaction(ctx, (tx) => {
            deleteWorkout(tx, workout.id);
            saveRest(tx, null);
          });
          set(IDLE);
        }
      },
    };
  });
}
