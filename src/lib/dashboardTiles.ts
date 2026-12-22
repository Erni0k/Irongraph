import { isOneOf, isRecord } from './guards';
import type { SessionMetric } from './exerciseStats';
import type { TileSize } from './tileGrid';

/** Dashboard tile types (SPEC §10). */
export const TILE_TYPES = [
  'last_workout',
  'body_weight',
  'dot_calendar',
  'volume_7d',
  'workouts_week',
  'exercise_metric',
] as const;
export type TileType = (typeof TILE_TYPES)[number];

/** Size each tile type has when added. */
export const TILE_TYPE_SIZES: Readonly<Record<TileType, TileSize>> = {
  last_workout: 'small',
  body_weight: 'small',
  dot_calendar: 'wide',
  volume_7d: 'wide',
  workouts_week: 'small',
  exercise_metric: 'small',
};

export const EXERCISE_TILE_METRICS = [
  'e1rm',
  'heaviest_weight',
] as const satisfies readonly SessionMetric[];
export type ExerciseTileMetric = (typeof EXERCISE_TILE_METRICS)[number];

/** Per-type tile configuration. Types without options store no config. */
export type TileConfig = {
  exercise_metric: { exerciseId: string; metric: ExerciseTileMetric };
};

type ConfiguredTileType = keyof TileConfig;

const configValidators: {
  [T in ConfiguredTileType]: (value: unknown) => value is TileConfig[T];
} = {
  exercise_metric: (value): value is TileConfig['exercise_metric'] =>
    isRecord(value) &&
    typeof value.exerciseId === 'string' &&
    isOneOf(EXERCISE_TILE_METRICS, value.metric),
};

/** Whether `config` is a valid stored configuration for a tile of `type`. */
export function isTileConfig<T extends ConfiguredTileType>(
  type: T,
  config: unknown,
): config is TileConfig[T] {
  return configValidators[type](config);
}

export function isConfiguredTileType(type: TileType): type is ConfiguredTileType {
  return Object.prototype.hasOwnProperty.call(configValidators, type);
}

/** Tile types that need no configuration. */
export type PlainTileType = Exclude<TileType, keyof TileConfig>;

/** Layout of a fresh install, in order (SPEC §10). */
export const DEFAULT_DASHBOARD_TILES: readonly PlainTileType[] = [
  'last_workout',
  'body_weight',
  'dot_calendar',
  'volume_7d',
  'workouts_week',
];
