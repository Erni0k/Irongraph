import { moveItem } from './reorder';

/** The part of a planned or logged exercise that its place in the list decides. */
type Grouped = { supersetGroup: number | null };

/**
 * The exercises in the groups they are performed in: a superset is a run of neighbours sharing
 * a group number, and any other exercise is a run of its own.
 */
export function supersetRuns<E extends Grouped>(exercises: readonly E[]): E[][] {
  const runs: E[][] = [];
  exercises.forEach((exercise, index) => {
    if (index > 0 && linkedWithNext(exercises, index - 1)) {
      runs.at(-1)!.push(exercise);
    } else {
      runs.push([exercise]);
    }
  });
  return runs;
}

/**
 * Tidies the group numbers after a change: a run of one is no superset any more, and runs are
 * renumbered 1, 2, ... from the top, so a split run never shares its number with the other
 * half. Entries that stay the same keep their identity.
 */
export function normalizeSupersets<E extends Grouped>(exercises: readonly E[]): E[] {
  let next = 1;
  return supersetRuns(exercises).flatMap((run) => {
    const supersetGroup = run.length > 1 ? next++ : null;
    return run.map((exercise) =>
      exercise.supersetGroup === supersetGroup ? exercise : { ...exercise, supersetGroup },
    );
  });
}

export function removeExerciseAt<E extends Grouped>(exercises: readonly E[], index: number): E[] {
  return normalizeSupersets(exercises.filter((_, current) => current !== index));
}

export function moveExercise<E extends Grouped>(
  exercises: readonly E[],
  from: number,
  to: number,
): E[] {
  return normalizeSupersets(moveItem(exercises, from, to));
}

/** Joins the exercise at `index` and the one below it into one superset, merging their groups. */
export function linkWithNext<E extends Grouped>(exercises: readonly E[], index: number): E[] {
  const upper = exercises[index];
  const lower = exercises[index + 1];
  if (upper === undefined || lower === undefined) {
    return [...exercises];
  }
  const used = exercises.map((exercise) => exercise.supersetGroup ?? 0);
  const supersetGroup = upper.supersetGroup ?? Math.max(0, ...used) + 1;
  const lowerGroup = lower.supersetGroup;
  return normalizeSupersets(
    exercises.map((exercise, current) => {
      const joins =
        current === index ||
        current === index + 1 ||
        (lowerGroup !== null && current > index && exercise.supersetGroup === lowerGroup);
      return joins ? { ...exercise, supersetGroup } : exercise;
    }),
  );
}

/** Takes the exercise out of its superset; the rest of the group stays together if it can. */
export function unlinkFromSuperset<E extends Grouped>(exercises: readonly E[], index: number): E[] {
  return normalizeSupersets(
    exercises.map((exercise, current) =>
      current === index ? { ...exercise, supersetGroup: null } : exercise,
    ),
  );
}

/** Whether the exercise and the one below it are in the same superset. */
export function linkedWithNext(exercises: readonly Grouped[], index: number): boolean {
  const group = exercises[index]?.supersetGroup ?? null;
  return group !== null && exercises[index + 1]?.supersetGroup === group;
}
