import { completeSets, type LoggingContext } from './setLogging';
import { isDone, keepSets, type LoggedExercise, type WorkoutContent } from './workoutContent';

/** What to do with sets that were not ticked off when the workout ends. */
export type OpenSets = 'remove' | 'complete';

/** How many sets are not ticked off. Warm-ups are apart, as they count in no other total. */
export function openSetCounts(content: WorkoutContent): { working: number; warmup: number } {
  const open = content.flatMap(({ sets }) => sets.filter((set) => !isDone(set)));
  const warmup = open.filter(({ setType }) => setType === 'warmup').length;
  return { working: open.length - warmup, warmup };
}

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
  return keepSets(content, (exercise) =>
    completeSets(exercise.sets, contextOf(exercise), now).flatMap((completion, index) => {
      const kept = openSets === 'complete' || isDone(exercise.sets[index]!);
      return kept && completion.done ? [completion.set] : [];
    }),
  );
}
