import { supersetRuns } from './exerciseOrder';
import { samePlannedSet, type PlannedExercise } from './planContent';

/** One way a workout differed from its plan, for "Update plan?" (SPEC §5). */
export type PlanChange =
  | {
      kind: 'exercisesAdded' | 'exercisesRemoved' | 'setsAdded' | 'setsRemoved' | 'setsChanged';
      count: number;
    }
  | { kind: 'reordered' | 'supersets' };

type Match = { planned: number; done: number };

/** Pairs equal exercises; one that appears more than once pairs up in order. */
function matchExercises(
  plan: readonly PlannedExercise[],
  workout: readonly PlannedExercise[],
): Match[] {
  const free = plan.map((exercise) => exercise.exerciseId as string | null);
  return workout.flatMap(({ exerciseId }, done) => {
    const planned = free.indexOf(exerciseId);
    if (planned === -1) {
      return [];
    }
    free[planned] = null;
    return [{ planned, done }];
  });
}

/** The exercises done together with the one at `index`, itself included. */
function supersetMembers(exercises: readonly PlannedExercise[], index: number): string {
  const run = supersetRuns(exercises).find((members) => members.includes(exercises[index]!))!;
  return run
    .map((exercise) => exercise.exerciseId)
    .sort()
    .join();
}

/**
 * How the workout, expressed as plan content, differs from the plan: exercises, their order and
 * supersets, sets, and new values. A swapped exercise is one removed and one added.
 */
export function planChanges(
  plan: readonly PlannedExercise[],
  workout: readonly PlannedExercise[],
): PlanChange[] {
  const matches = matchExercises(plan, workout);
  const counts = {
    exercisesAdded: workout.length - matches.length,
    exercisesRemoved: plan.length - matches.length,
    setsAdded: 0,
    setsRemoved: 0,
    setsChanged: 0,
  };
  for (const { planned, done } of matches) {
    const before = plan[planned]!.sets;
    const after = workout[done]!.sets;
    counts.setsAdded += Math.max(0, after.length - before.length);
    counts.setsRemoved += Math.max(0, before.length - after.length);
    counts.setsChanged += after.filter((set, index) => {
      const old = before[index];
      return old !== undefined && !samePlannedSet(old, set);
    }).length;
  }

  const reordered = matches.some(
    ({ planned }, index) => planned < (matches[index - 1]?.planned ?? 0),
  );
  const supersets = matches.some(
    ({ planned, done }) => supersetMembers(plan, planned) !== supersetMembers(workout, done),
  );

  const kinds = Object.keys(counts) as (keyof typeof counts)[];
  return [
    ...kinds.flatMap((kind) => (counts[kind] > 0 ? [{ kind, count: counts[kind] }] : [])),
    ...(reordered ? [{ kind: 'reordered' } as const] : []),
    ...(supersets ? [{ kind: 'supersets' } as const] : []),
  ];
}
