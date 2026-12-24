import { addableTileTypes, hasTileSettings, TILE_TYPES, tileShape } from './dashboardTiles';

describe('tileShape', () => {
  it('gives wide tiles the height their type needs', () => {
    expect(tileShape({ type: 'dot_calendar', size: 'wide' })).toBe('tall');
    expect(tileShape({ type: 'volume_7d', size: 'wide' })).toBe('low');
    expect(tileShape({ type: 'last_workout', size: 'wide' })).toBe('wide');
    expect(tileShape({ type: 'volume_7d', size: 'small' })).toBe('small');
  });
});

describe('hasTileSettings', () => {
  it('is for tiles with a choice of sizes or a configuration', () => {
    expect(TILE_TYPES.filter(hasTileSettings)).toEqual([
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
