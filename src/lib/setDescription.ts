import { labelSets, type SetLabel } from './setLabels';
import { fillSets, hasRequiredValues, type LoggingContext } from './setLogging';
import type { LoggedExercise, LoggedSet } from './workoutContent';

/** A set as told in words, outside the workout screen. */
export type SetDescription = {
  /** With empty values taken from the previous result, which is what ticking it off keeps. */
  set: LoggedSet;
  label: SetLabel;
  /** How many sets of the exercise have a number; the others go by their type. */
  numberedSets: number;
  /** Whether it has every value it needs to be ticked off. */
  ready: boolean;
};

/** Describes the set at `index` of an exercise. */
export function describeSet(
  { sets }: LoggedExercise,
  index: number,
  context: LoggingContext,
): SetDescription {
  const labelled = labelSets(fillSets(sets, context));
  const { set, label } = labelled[index]!;
  return {
    set,
    label,
    numberedSets: labelled.filter((other) => other.label.kind === 'number').length,
    ready: hasRequiredValues(set, context.type),
  };
}
