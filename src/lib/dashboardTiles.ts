import { isOneOf, isRecord, isText, type Check } from './guards';
import type { SessionMetric } from './exerciseStats';
import type { TileShape, TileSize } from './tileGrid';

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

/** The sizes a tile type looks good in; new tiles get the first one. */
export const TILE_TYPE_SIZES: Readonly<Record<TileType, readonly [TileSize, ...TileSize[]]>> = {
  last_workout: ['small', 'wide'],
  body_weight: ['small'],
  dot_calendar: ['wide'],
  volume_7d: ['wide', 'small'],
  workouts_week: ['small'],
  exercise_metric: ['small', 'wide'],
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
  [T in ConfiguredTileType]: Check<TileConfig[T]>;
} = {
  exercise_metric: (value): value is TileConfig['exercise_metric'] =>
    isRecord(value) && isText(value.exerciseId) && isOneOf(EXERCISE_TILE_METRICS, value.metric),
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

/** Whether anything about how a tile of `type` looks can be chosen. */
export const hasTileSettings = (type: TileType): boolean =>
  isConfiguredTileType(type) || TILE_TYPE_SIZES[type].length > 1;

/** Tile types that need no configuration. */
export type PlainTileType = Exclude<TileType, keyof TileConfig>;

/** Types whose wide tile holds more, or less, than the others. */
const WIDE_SHAPES: Partial<Record<TileType, TileShape>> = {
  dot_calendar: 'tall',
  volume_7d: 'low',
};

/** The slot a tile takes in the grid. */
export const tileShape = ({ type, size }: { type: TileType; size: TileSize }): TileShape =>
  size === 'wide' ? (WIDE_SHAPES[type] ?? size) : size;

/** The types to offer for a new tile: a second one without configuration would show the same. */
export const addableTileTypes = (tiles: readonly { type: TileType }[]): TileType[] =>
  TILE_TYPES.filter(
    (type) => isConfiguredTileType(type) || !tiles.some((tile) => tile.type === type),
  );

/** Layout of a fresh install, in order (SPEC §10). */
export const DEFAULT_DASHBOARD_TILES: readonly PlainTileType[] = [
  'last_workout',
  'body_weight',
  'dot_calendar',
  'volume_7d',
];
