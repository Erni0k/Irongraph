import { and, asc, eq } from 'drizzle-orm';

import {
  isConfiguredTileType,
  isTileConfig,
  TILE_TYPE_SIZES,
  type PlainTileType,
  type TileConfig,
  type TileType,
} from '@/lib/dashboardTiles';
import type { TileSize } from '@/lib/tileGrid';

import type { Db } from '../database';
import { dashboardTiles } from '../schema';
import { applyOrder, nextPosition, type DataContext } from './context';

type TileRow = typeof dashboardTiles.$inferSelect;

/** A tile with its config typed by its type; `config` is null for types without options. */
export type DashboardTile = Omit<TileRow, 'type' | 'config'> &
  (
    | { type: PlainTileType; config: null }
    | { [T in keyof TileConfig]: { type: T; config: TileConfig[T] } }[keyof TileConfig]
  );

/** Narrows a stored row; a configured tile whose config is unreadable is dropped. */
function toTile({ type, config, ...rest }: TileRow): DashboardTile | null {
  if (!isConfiguredTileType(type)) {
    return { ...rest, type, config: null };
  }
  return isTileConfig(type, config) ? { ...rest, type, config } : null;
}

/** Config argument: required for types with options, absent for the rest. */
type ConfigArg<T extends TileType> = T extends keyof TileConfig ? [config: TileConfig[T]] : [];

/** Tiles in display order. */
export function listTiles(db: Db): DashboardTile[] {
  return db
    .select()
    .from(dashboardTiles)
    .orderBy(asc(dashboardTiles.position))
    .all()
    .flatMap((row) => toTile(row) ?? []);
}

/** Appends a tile with the default size of its type and returns its id. */
export function addTile<T extends TileType>(
  ctx: DataContext,
  type: T,
  ...[config]: ConfigArg<T>
): string {
  const now = ctx.now();
  const id = ctx.newId();
  ctx.db
    .insert(dashboardTiles)
    .values({
      id,
      type,
      size: TILE_TYPE_SIZES[type][0],
      position: nextPosition(ctx.db, dashboardTiles, dashboardTiles.position),
      config: config ?? null,
      createdAt: now,
      updatedAt: now,
    })
    .run();
  return id;
}

/** Changes the options of a tile; `type` must be the tile's type, so the config fits it. */
export function updateTileConfig<T extends keyof TileConfig>(
  ctx: DataContext,
  id: string,
  type: T,
  config: TileConfig[T],
): void {
  ctx.db
    .update(dashboardTiles)
    .set({ config, updatedAt: ctx.now() })
    .where(and(eq(dashboardTiles.id, id), eq(dashboardTiles.type, type)))
    .run();
}

export function resizeTile(ctx: DataContext, id: string, size: TileSize): void {
  ctx.db
    .update(dashboardTiles)
    .set({ size, updatedAt: ctx.now() })
    .where(eq(dashboardTiles.id, id))
    .run();
}

export function removeTile(ctx: DataContext, id: string): void {
  ctx.db.delete(dashboardTiles).where(eq(dashboardTiles.id, id)).run();
}

export function reorderTiles(ctx: DataContext, ids: readonly string[]): void {
  applyOrder(ctx, ids, (db, id, position) => {
    db.update(dashboardTiles).set({ position }).where(eq(dashboardTiles.id, id)).run();
  });
}
