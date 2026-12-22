import type { ExerciseType } from './exerciseCatalog';
import { MAX_WORKOUT_NAME_LENGTH } from './names';
import {
  addExercises,
  addSet,
  newSet,
  removeSet,
  updateEntry,
  updateSet,
  type FinishedWorkout,
} from './workoutContent';
import {
  draftTimes,
  sameWorkoutDraft,
  toWorkoutDraft,
  validateWorkoutDraft,
  type WorkoutDraft,
} from './workoutDraft';

const HOUR = 60 * 60 * 1000;
const at = (day: number, hour: number, minute = 0, second = 0) =>
  new Date(2026, 0, day, hour, minute, second).getTime();

const stored: FinishedWorkout = {
  name: 'Upper',
  note: null,
  startedAt: at(5, 18, 0, 42),
  endedAt: at(5, 19, 5, 7),
  exercises: [
    {
      id: 'e1',
      exerciseId: 'bench',
      supersetGroup: 1,
      restSeconds: null,
      note: null,
      sets: [
        newSet('s1', { weightKg: 100, reps: 5, completedAt: at(5, 18, 10) }),
        newSet('s2', { weightKg: 100, reps: 4, completedAt: at(5, 18, 15) }),
      ],
    },
    {
      id: 'e2',
      exerciseId: 'plank',
      supersetGroup: 1,
      restSeconds: null,
      note: null,
      sets: [newSet('s3', { durationS: 60, completedAt: at(5, 18, 20) })],
    },
  ],
};

const TYPES: Record<string, ExerciseType> = { bench: 'weight_reps', plank: 'duration' };

const validate = (draft: WorkoutDraft, types = TYPES) =>
  validateWorkoutDraft(draft, { stored, typeOf: (id) => types[id]!, now: at(10, 12) });

const draft = toWorkoutDraft(stored);

describe('workout draft', () => {
  it('shows the stored workout and saves it unchanged', () => {
    expect(draft).toMatchObject({ note: '', startTime: '18:00', endTime: '19:05' });
    const result = validate(draft);
    expect(result).toEqual({ ok: true, value: stored, incompleteSets: 0 });
    // The same objects, which is how saving sees that there is nothing to write.
    expect(
      result.ok && result.value.exercises.map((entry, i) => entry === draft.exercises[i]),
    ).toEqual([true, true]);
  });

  it('notices edits, but not an exercise added and removed again', () => {
    let next = 0;
    const added = addExercises(draft.exercises, ['bench'], () => `new${(next += 1)}`);
    expect(sameWorkoutDraft(draft, { ...draft, exercises: added })).toBe(false);
    expect(sameWorkoutDraft(draft, { ...draft, exercises: added.slice(0, 2) })).toBe(true);
    expect(sameWorkoutDraft(draft, { ...draft, endTime: '19:06' })).toBe(false);
    const edited = updateSet(draft.exercises, 's1', { reps: 6 });
    expect(sameWorkoutDraft(draft, { ...draft, exercises: edited })).toBe(false);
  });
});

describe('draftTimes', () => {
  it('moves the workout to another day and time', () => {
    const moved = { ...draft, day: draft.day - 2, startTime: '7:30' };
    expect(draftTimes(moved, stored)).toEqual({ startedAt: at(3, 7, 30), endedAt: at(3, 19, 5) });
  });

  it('puts an end before the start on the next day', () => {
    const late = { ...draft, startTime: '23:30', endTime: '00:45' };
    expect(draftTimes(late, stored)).toEqual({ startedAt: at(5, 23, 30), endedAt: at(6, 0, 45) });
  });

  it('keeps times that were not edited exact, however long the workout ran', () => {
    const forgotten = { ...stored, endedAt: stored.startedAt + 50 * HOUR };
    const times = { startedAt: forgotten.startedAt, endedAt: forgotten.endedAt };
    expect(draftTimes({ ...toWorkoutDraft(forgotten), name: 'Other' }, forgotten)).toEqual(times);
  });

  it('has no times while one is incomplete', () => {
    expect(draftTimes({ ...draft, endTime: '19:' }, stored)).toBeNull();
  });
});

describe('validateWorkoutDraft', () => {
  it('trims texts and refuses bad names and times', () => {
    expect(validate({ ...draft, name: ' Push ', note: ' Good ' })).toMatchObject({
      value: { name: 'Push', note: 'Good' },
    });
    const errorOf = (patch: Partial<WorkoutDraft>) => {
      const result = validate({ ...draft, ...patch });
      return result.ok ? null : result.error;
    };
    expect(errorOf({ name: ' ' })).toBe('nameRequired');
    expect(errorOf({ name: 'x'.repeat(MAX_WORKOUT_NAME_LENGTH + 1) })).toBe('nameTooLong');
    expect(errorOf({ startTime: '25:00' })).toBe('timeInvalid');
    expect(errorOf({ day: draft.day + 30 })).toBe('startInFuture');
    expect(errorOf({ exercises: [] })).toBe('nothingLogged');
  });

  it('trims exercise notes and stores blank ones as null', () => {
    const noteSaved = (note: string) => {
      const exercises = updateEntry(draft.exercises, 'e1', (entry) => ({ ...entry, note }));
      const result = validate({ ...draft, exercises });
      return result.ok && result.value.exercises[0]?.note;
    };
    expect(noteSaved(' Slow ')).toBe('Slow');
    expect(noteSaved(' ')).toBeNull();
  });

  it('marks added sets as done at the end of the workout', () => {
    const exercises = updateEntry(draft.exercises, 'e1', (entry) => addSet(entry, 'new'));
    const result = validate({ ...draft, exercises });
    expect(result.ok && result.value.exercises[0]?.sets[2]).toMatchObject({
      id: 'new',
      weightKg: 100,
      reps: 4,
      completedAt: stored.endedAt,
    });
  });

  it('leaves out edited sets without values, and exercises and supersets they end', () => {
    const exercises = updateSet(draft.exercises, 's3', { durationS: null });
    const result = validate({ ...draft, exercises });
    expect(result).toMatchObject({ ok: true, incompleteSets: 1 });
    expect(
      result.ok && result.value.exercises.map((entry) => [entry.id, entry.supersetGroup]),
    ).toEqual([['e1', null]]);
  });

  it('does not count removed sets as incomplete', () => {
    const exercises = removeSet(draft.exercises, 's3');
    expect(validate({ ...draft, exercises })).toMatchObject({ ok: true, incompleteSets: 0 });
  });

  it('keeps sets that were not edited when the exercise has another type by now', () => {
    const result = validate({ ...draft, name: 'Push' }, { ...TYPES, bench: 'duration' });
    expect(result).toMatchObject({ ok: true, incompleteSets: 0 });
    expect(result.ok && result.value.exercises[0]?.sets).toEqual(stored.exercises[0]?.sets);
  });
});
