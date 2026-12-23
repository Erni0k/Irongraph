import { addableTileTypes, hasTileOptions, TILE_TYPES } from './dashboardTiles';

describe('hasTileOptions', () => {
  it('is true for types with a configuration or a choice of sizes', () => {
    expect(TILE_TYPES.filter(hasTileOptions)).toEqual([
      'last_workout',
      'volume_7d',
      'exercise_metric',
    ]);
  });
});

describe('addableTileTypes', () => {
  it('offers types without configuration once, and exercises always', () => {
    expect(addableTileTypes([])).toEqual(TILE_TYPES);
    expect(
      addableTileTypes([
        { type: 'exercise_metric' },
        { type: 'dot_calendar' },
        { type: 'body_weight' },
      ]),
    ).toEqual(['last_workout', 'volume_7d', 'workouts_week', 'exercise_metric']);
  });
});
