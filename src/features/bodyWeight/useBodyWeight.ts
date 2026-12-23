import { data } from '@/db/client';
import {
  getLatestBodyWeight,
  listBodyWeight,
  type BodyWeightEntry,
} from '@/db/repositories/bodyWeight';
import { bodyWeightEntries } from '@/db/schema';
import { useLiveRead } from '@/db/useLiveRead';

const TABLES = [bodyWeightEntries];

/** Every entry, newest first; live. */
export function useBodyWeightEntries(): BodyWeightEntry[] {
  return useLiveRead(() => listBodyWeight(data.db), TABLES, []);
}

export function useLatestBodyWeight(): BodyWeightEntry | null {
  return useLiveRead(() => getLatestBodyWeight(data.db), TABLES, []);
}
