import { supersetRuns } from './exerciseOrder';
import { isDone, type LoggedExercise, type LoggedSet, type WorkoutContent } from './workoutContent';

type Step = { run: LoggedExercise[]; round: number; set: LoggedSet };

/**
 * Every set in the order it is performed: exercise by exercise, while a superset goes round by
 * round, i.e. the first set of each of its exercises, then the second of each, ...
 */
const performanceOrder = (content: WorkoutContent): Step[] =>
  supersetRuns(content).flatMap((run) => {
    const rounds = Math.max(...run.map(({ sets }) => sets.length));
    return Array.from({ length: rounds }, (_, round) =>
      run.flatMap(({ sets }) => {
        const set = sets[round];
        return set === undefined ? [] : [{ run, round, set }];
      }),
    ).flat();
  });

/**
 * Whether a rest follows the set: always outside supersets, and inside one only after the last
 * exercise of the round (SPEC §6). Exercises that have no set left in the round do not count.
 */
export function restFollows(content: WorkoutContent, setId: string): boolean {
  const steps = performanceOrder(content);
  const index = steps.findIndex(({ set }) => set.id === setId);
  const step = steps[index];
  const next = steps[index + 1];
  return step !== undefined && !(next?.run === step.run && next.round === step.round);
}

/** The set to do now: the first open one after the set ticked off last, or else the first open. */
export function activeSetId(content: WorkoutContent): string | null {
  const steps = performanceOrder(content);
  let last = -1;
  let lastDoneAt = 0;
  steps.forEach(({ set }, index) => {
    if (set.completedAt !== null && set.completedAt >= lastDoneAt) {
      last = index;
      lastDoneAt = set.completedAt;
    }
  });
  const open = [...steps.slice(last + 1), ...steps].find(({ set }) => !isDone(set));
  return open?.set.id ?? null;
}
