import { data } from '@/db/client';
import { listTiles, type DashboardTile } from '@/db/repositories/dashboardTiles';
import { dashboardTiles } from '@/db/schema';
import { useLiveRead } from '@/db/useLiveRead';
import { tileShape } from '@/lib/dashboardTiles';
import type { TileShape } from '@/lib/tileGrid';

/** A tile with the slot it takes in the grid. */
export type PlacedTile = DashboardTile & { shape: TileShape };

const TABLES = [dashboardTiles];

const readTiles = (): PlacedTile[] =>
  listTiles(data.db).map((tile) => ({ ...tile, shape: tileShape(tile) }));

/** The tiles in the order of the dashboard; live. */
export function useDashboardTiles(): PlacedTile[] {
  return useLiveRead(readTiles, TABLES, []);
}
