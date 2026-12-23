import { data } from '@/db/client';
import { listTiles, type DashboardTile } from '@/db/repositories/dashboardTiles';
import { dashboardTiles } from '@/db/schema';
import { useLiveRead } from '@/db/useLiveRead';

const TABLES = [dashboardTiles];

/** The tiles in the order of the dashboard; live. */
export function useDashboardTiles(): DashboardTile[] {
  return useLiveRead(() => listTiles(data.db), TABLES, []);
}
