import { normalizeSupersets } from './exerciseOrder';
import { completeSets, type LoggingContext } from './setLogging';
import { isDone, type LoggedExercise, type WorkoutContent } from './workoutContent';

/** What to do with sets that were not ticked off when the workout ends. */
export type OpenSets = 'remove' | 'complete';

export const openSetCount = (content: WorkoutContent): number =>
  content.reduce((count, { sets }) => count + sets.filter((set) => !isDone(set)).length, 0);

/**
 * The content of a finished workout: done sets only, all with the values they need. Open sets
 * go away, or are ticked off as long as they have values; exercises left without sets go away too.
 */
export function finishedContent(
  content: WorkoutContent,
  openSets: OpenSets,
  contextOf: (exercise: LoggedExercise) => LoggingContext,
  now: number,
): LoggedExercise[] {
  const finished = content.map((exercise) => {
    const completions = completeSets(exercise.sets, contextOf(exercise), now);
    const sets = completions.flatMap((completion, index) => {
      const kept = openSets === 'complete' || isDone(exercise.sets[index]!);
      return kept && completion.done ? [completion.set] : [];
    });
    return { ...exercise, sets };
  });
  return normalizeSupersets(finished.filter((exercise) => exercise.sets.length > 0));
}
