import type { ExerciseType, SetType } from './exerciseCatalog';
import { pickMeasures, VALUE_COLUMNS, type MeasureField, type SetMeasures } from './setFields';
import { isDone, type LoggedSet, type SetValues } from './workoutContent';

/** A set of an earlier workout, as far as "previous" values need it. */
export type PreviousSet = SetMeasures & Pick<SetValues, 'setType' | 'completedAt'>;

const isWarmup = (set: { setType: SetType }) => set.setType === 'warmup';

/**
 * The previous result for each set, by position: the nth working set gets the nth working set
 * of the last workout, whatever warm-ups either had, and warm-ups match among themselves.
 */
export function matchPrevious(
  sets: readonly { setType: SetType }[],
  previous: readonly PreviousSet[],
): (PreviousSet | null)[] {
  const done = previous.filter(isDone);
  const warmups = done.filter(isWarmup).values();
  const working = done.filter((set) => !isWarmup(set)).values();
  return sets.map((set) => (isWarmup(set) ? warmups : working).next().value ?? null);
}

/** Fields that must have a value before a set can be ticked off. */
const REQUIRED_FIELDS: Record<ExerciseType, readonly MeasureField[]> = {
  weight_reps: ['weight', 'reps'],
  // No added weight is a plain body-weight set.
  bodyweight_reps: ['reps'],
  duration: ['duration'],
  // Machines without a distance readout still log their time.
  distance_duration: ['duration'],
};

/** The set's own measures, with empty ones taken from the previous result shown in their place. */
const fillFromPrevious = (
  set: SetMeasures,
  type: ExerciseType,
  previous: SetMeasures | null,
): Partial<SetMeasures> =>
  pickMeasures(type, (column) => set[column] ?? previous?.[column] ?? null);

const missingField = (set: SetMeasures, type: ExerciseType): MeasureField | null =>
  REQUIRED_FIELDS[type].find((field) => set[VALUE_COLUMNS[field]] === null) ?? null;

/** Whether the set has every value it needs to count as done. */
export const hasRequiredValues = (set: SetMeasures, type: ExerciseType): boolean =>
  missingField(set, type) === null;

/** What logging the sets of an exercise depends on besides the sets themselves. */
export type LoggingContext = { type: ExerciseType; previous: readonly PreviousSet[] };

/** A set ticked off, or the first field that still needs a value before it can be. */
export type Completion = { done: true; set: LoggedSet } | { done: false; missing: MeasureField };

/** The sets with empty values taken from the previous results that are shown in their place. */
export function fillSets(
  sets: readonly LoggedSet[],
  { type, previous }: LoggingContext,
): LoggedSet[] {
  const matched = matchPrevious(sets, previous);
  return sets.map((set, index) => ({
    ...set,
    ...fillFromPrevious(set, type, matched[index] ?? null),
  }));
}

/**
 * Ticks off each set of an exercise at `now`, as far as it can be: empty values come from the
 * previous result shown in their place. A set done already stays as it is, unless a value it
 * needs was cleared since.
 */
export function completeSets(
  sets: readonly LoggedSet[],
  context: LoggingContext,
  now: number,
): Completion[] {
  const { type } = context;
  const allFilled = fillSets(sets, context);
  return sets.map((set, index) => {
    if (isDone(set) && hasRequiredValues(set, type)) {
      return { done: true, set };
    }
    const filled = allFilled[index]!;
    const missing = missingField(filled, type);
    return missing === null
      ? { done: true, set: { ...filled, completedAt: set.completedAt ?? now } }
      : { done: false, missing };
  });
}
