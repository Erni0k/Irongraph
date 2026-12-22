import { data } from '@/db/client';
import {
  getFolder,
  listFolders,
  type Folder,
  type FolderWithCount,
} from '@/db/repositories/folders';
import {
  getPlanDetail,
  listPlans,
  type PlanDetail,
  type PlanSummary,
} from '@/db/repositories/plans';
import { exercises, folders, planExercises, plans, planSets, workouts } from '@/db/schema';
import { useLiveRead } from '@/db/useLiveRead';

const SUMMARY_TABLES = [plans, planExercises, workouts];
const FOLDER_TABLES = [folders, plans];
const DETAIL_TABLES = [plans, planExercises, planSets, exercises, workouts];

/** Every plan with its exercise count and last workout, in display order; live. */
export function usePlanSummaries(): PlanSummary[] {
  return useLiveRead(() => listPlans(data.db), SUMMARY_TABLES, []);
}

/** The plans of one folder, or the loose plans for `null`. */
export function usePlansIn(folderId: string | null): PlanSummary[] {
  return usePlanSummaries().filter((plan) => plan.folderId === folderId);
}

export function useFolders(): FolderWithCount[] {
  return useLiveRead(() => listFolders(data.db), FOLDER_TABLES, []);
}

export function useFolder(id: string): Folder | null {
  return useLiveRead(() => getFolder(data.db, id), FOLDER_TABLES, [id]);
}

/** A plan with its content; null when it does not exist, or for no plan at all. */
export function usePlanDetail(id: string | null): PlanDetail | null {
  return useLiveRead(() => (id === null ? null : getPlanDetail(data.db, id)), DETAIL_TABLES, [id]);
}
