import { dayOf, timeAt, type Day } from './calendar';
import type { ExerciseType } from './exerciseCatalog';
import type { WorkoutTimes } from './duration';
import { MAX_WORKOUT_NAME_LENGTH, nameError, type NameError } from './names';
import { normalizeNote } from './notes';
import { hasRequiredValues } from './setLogging';
import { formatTimeOfDay, minutesOfDay, parseTimeInput } from './timeOfDay';
import {
  isDone,
  keepSets,
  type FinishedWorkout,
  type LoggedExercise,
  type WorkoutContent,
} from './workoutContent';

/** A finished workout as the editor changes it, in memory until it is saved. */
export type WorkoutDraft = {
  name: string;
  note: string;
  /** The day it started. */
  day: Day;
  /** Times of day as typed, e.g. `18:30`. */
  startTime: string;
  endTime: string;
  /** Edited with the functions of `workoutContent` and `exerciseOrder`. */
  exercises: WorkoutContent;
};

export const toWorkoutDraft = (workout: FinishedWorkout): WorkoutDraft => ({
  name: workout.name,
  note: workout.note ?? '',
  day: dayOf(workout.startedAt),
  startTime: formatTimeOfDay(minutesOfDay(workout.startedAt)),
  endTime: formatTimeOfDay(minutesOfDay(workout.endedAt)),
  exercises: workout.exercises,
});

const sameTimes = (a: WorkoutDraft, b: WorkoutDraft) =>
  a.day === b.day && a.startTime === b.startTime && a.endTime === b.endTime;

/** Whether nothing was edited. A value typed and then typed back counts as an edit. */
export const sameWorkoutDraft = (a: WorkoutDraft, b: WorkoutDraft): boolean =>
  a.name === b.name &&
  a.note === b.note &&
  sameTimes(a, b) &&
  a.exercises.length === b.exercises.length &&
  a.exercises.every((exercise, index) => exercise === b.exercises[index]);

/**
 * When the edited workout started and ended, or null while a typed time is not valid. An end
 * before the start is on the next day. Times that were not edited stay exact: the draft shows
 * them without seconds, and without the days of a workout that ran for more than one.
 */
export function draftTimes(draft: WorkoutDraft, stored: FinishedWorkout): WorkoutTimes | null {
  if (sameTimes(draft, toWorkoutDraft(stored))) {
    return { startedAt: stored.startedAt, endedAt: stored.endedAt };
  }
  const start = parseTimeInput(draft.startTime);
  const end = parseTimeInput(draft.endTime);
  if (start === null || end === null) {
    return null;
  }
  return {
    startedAt: timeAt(draft.day, start),
    endedAt: timeAt(end < start ? draft.day + 1 : draft.day, end),
  };
}

export type WorkoutDraftError = NameError | 'timeInvalid' | 'startInFuture' | 'nothingLogged';

export type WorkoutDraftResult =
  | {
      ok: true;
      value: FinishedWorkout;
      /** Sets left out of `value` because they lack a value their exercise needs. */
      incompleteSets: number;
    }
  | { ok: false; error: WorkoutDraftError };

type DraftContext = {
  /** The workout the draft was made from. */
  stored: FinishedWorkout;
  typeOf: (exerciseId: string) => ExerciseType;
  now: number;
};

/**
 * Checks a draft and returns the workout to store. Like after Finish, it holds done sets with
 * the values they need, and no exercise without sets. Sets that were not edited stay whatever
 * they hold: the exercise may have been of another type when they were logged.
 */
export function validateWorkoutDraft(
  draft: WorkoutDraft,
  { stored, typeOf, now }: DraftContext,
): WorkoutDraftResult {
  const name = draft.name.trim();
  const invalidName = nameError(name, MAX_WORKOUT_NAME_LENGTH);
  if (invalidName !== null) {
    return { ok: false, error: invalidName };
  }
  const times = draftTimes(draft, stored);
  if (times === null) {
    return { ok: false, error: 'timeInvalid' };
  }
  if (times.startedAt > now) {
    return { ok: false, error: 'startInFuture' };
  }

  const untouched = new Set(stored.exercises.flatMap(({ sets }) => sets));
  const completeSetsOf = ({ exerciseId, sets }: LoggedExercise) =>
    sets.filter((set) => untouched.has(set) || hasRequiredValues(set, typeOf(exerciseId)));
  const exercises = keepSets(draft.exercises, (exercise) =>
    completeSetsOf(exercise).map((set) =>
      isDone(set) ? set : { ...set, completedAt: times.endedAt },
    ),
  );
  if (exercises.length === 0) {
    return { ok: false, error: 'nothingLogged' };
  }

  return {
    ok: true,
    value: {
      name,
      note: normalizeNote(draft.note),
      ...times,
      exercises: exercises.map(withNormalizedNote),
    },
    incompleteSets: setCount(draft.exercises) - setCount(exercises),
  };
}

/** Keeps the identity of an exercise whose note is fine, like the edits of `workoutContent`. */
function withNormalizedNote(exercise: LoggedExercise): LoggedExercise {
  const note = normalizeNote(exercise.note);
  return note === exercise.note ? exercise : { ...exercise, note };
}

const setCount = (content: WorkoutContent) =>
  content.reduce((count, { sets }) => count + sets.length, 0);
