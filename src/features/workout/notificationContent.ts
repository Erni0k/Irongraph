import type { Db } from '@/db/database';
import { getSettings } from '@/db/repositories/settings';
import { exercises, settings, workouts } from '@/db/schema';
import { setPhrase } from '@/features/sets/format';
import { t } from '@/i18n';
import { joinDetails, setTypeLabel } from '@/i18n/labels';
import { describeSet, type SetDescription } from '@/lib/setDescription';
import { activeSetId } from '@/lib/setOrder';
import type { WeightUnit } from '@/lib/units';
import { findSet } from '@/lib/workoutContent';
import type { WorkoutTimer } from '@modules/rest-timer';
import type { ExerciseType } from '@/lib/exerciseCatalog';

import type { ActiveWorkout } from './createWorkoutStore';
import { exerciseOf, loggingContext } from './exerciseReads';

/** Everything `notificationContent` reads: previous results change with `workouts`. */
export const CONTENT_TABLES = [exercises, settings, workouts];

export type NotificationContent = Pick<WorkoutTimer, 'title' | 'text' | 'restText' | 'setId'> & {
  /** The library exercise to show a picture of. */
  libraryId: string | null;
};

/** "Set 2/3 · 66 kg × 8 reps", "Warm-up · 40 kg × 10 reps", or "Set 1/3" without values. */
function nextSetText(
  { set, label, numberedSets }: SetDescription,
  type: ExerciseType,
  unit: WeightUnit,
): string {
  const name =
    label.kind === 'number'
      ? t('notifications.set', { number: label.number, total: numberedSets })
      : setTypeLabel(label.type);
  const values = setPhrase(set, type, unit);
  return joinDetails(values === '' ? [name] : [name, values]);
}

/** What the notification says about a workout: its next set, or how it stands without one. */
export function notificationContent(
  db: Db,
  { name, exercises }: Pick<ActiveWorkout, 'name' | 'exercises'>,
): NotificationContent {
  const activeId = activeSetId(exercises);
  const active = activeId === null ? null : findSet(exercises, activeId);
  if (active === null) {
    const text = exercises.some(({ sets }) => sets.length > 0)
      ? t('notifications.allDone')
      : t('workout.inProgress');
    return { title: name, text, restText: text, libraryId: null, setId: null };
  }
  const exercise = exerciseOf(db, active.entry);
  const next = describeSet(active.entry, active.index, loggingContext(db, exercise));
  const text = nextSetText(next, exercise.type, getSettings(db).weightUnit);
  return {
    title: exercise.name,
    text,
    restText: t('notifications.next', { set: text }),
    libraryId: exercise.libraryId,
    setId: next.ready ? next.set.id : null,
  };
}
