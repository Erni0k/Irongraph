import { toFinishedWorkout, type ImportedWorkout, type ImportTarget } from '@/lib/workoutImport';

import { inTransaction, type DataContext } from './repositories/context';
import { getExercise, isExerciseInUse } from './repositories/exercises';
import { addFinishedWorkout, listWorkoutStarts } from './repositories/workouts';
import type { Db } from './database';

/** Workouts saved at once: enough to be quick, few enough to show progress in between. */
const BATCH_SIZE = 10;

/**
 * The workouts that are not in the history yet. Their start is enough to tell: hardly anyone
 * starts two in the same minute, while an imported workout may well get a better name. Two in one
 * file are both added, unless the import is interrupted between them.
 */
export function workoutsToImport(db: Db, workouts: readonly ImportedWorkout[]): ImportedWorkout[] {
  const stored = listWorkoutStarts(db);
  return workouts.filter(({ startedAt }) => !stored.has(startedAt));
}

export type ImportResult = {
  workouts: number;
  sets: number;
  /** Sets left out because their exercise cannot hold them. */
  skippedSets: number;
  /** Custom exercises that had not been used before. */
  newExercises: number;
  /** Workouts left out because they were in the history already. */
  duplicates: number;
};

type ImportOptions = {
  /** What each exercise name in the workouts stands for. */
  targets: ReadonlyMap<string, ImportTarget>;
  /** For workouts without a name. */
  defaultName: string;
  /** Called before each batch with the fraction done; the next one waits for it. */
  onProgress: (fraction: number) => Promise<void>;
};

const countSets = (workouts: readonly { exercises: readonly { sets: readonly unknown[] }[] }[]) =>
  workouts.flatMap(({ exercises }) => exercises.flatMap(({ sets }) => sets)).length;

const isNewCustom = (db: Db, id: string) =>
  getExercise(db, id)?.source === 'custom' && !isExerciseInUse(db, id);

/**
 * Adds the workouts to the history, leaving out those it has. The database works synchronously,
 * so one transaction for everything could not show progress; each batch has its own. When one
 * fails, those before it stay, and importing the file again adds just the rest.
 */
export async function importWorkouts(
  ctx: DataContext,
  imported: readonly ImportedWorkout[],
  { targets, defaultName, onProgress }: ImportOptions,
): Promise<ImportResult> {
  const pending = workoutsToImport(ctx.db, imported);
  const exerciseFor = (name: string): ImportTarget => {
    const target = targets.get(name);
    if (target === undefined) {
      throw new Error(`No exercise for the imported name ${name}`);
    }
    return target;
  };
  const workouts = pending
    .map((workout) => toFinishedWorkout(workout, { exerciseFor, defaultName, newId: ctx.newId }))
    // None of its sets may fit the chosen exercises.
    .filter(({ exercises }) => exercises.length > 0);
  const usedIds = new Set(
    workouts.flatMap(({ exercises }) => exercises.map(({ exerciseId }) => exerciseId)),
  );
  const sets = countSets(workouts);
  const result: ImportResult = {
    workouts: workouts.length,
    sets,
    skippedSets: countSets(pending) - sets,
    newExercises: [...usedIds].filter((id) => isNewCustom(ctx.db, id)).length,
    duplicates: imported.length - pending.length,
  };

  for (let start = 0; start < workouts.length; start += BATCH_SIZE) {
    await onProgress(start / workouts.length);
    inTransaction(ctx, (tx) => {
      workouts
        .slice(start, start + BATCH_SIZE)
        .forEach((workout) => addFinishedWorkout(tx, workout));
    });
  }
  return result;
}
