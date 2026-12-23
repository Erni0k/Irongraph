import { DEFAULT_SETTINGS, isSettingKey, isValidSetting, resolveSettings } from './settings';

describe('DEFAULT_SETTINGS', () => {
  it('matches the defaults from the spec', () => {
    expect(DEFAULT_SETTINGS).toEqual({
      weightUnit: 'kg',
      e1rmFormula: 'epley',
      accent: 'off',
      defaultRestSeconds: 90,
      rpeColumn: false,
      workoutSounds: true,
      restEndSound: false,
      keepScreenAwake: false,
    });
  });
});

describe('resolveSettings', () => {
  it('returns the defaults when nothing is stored', () => {
    expect(resolveSettings([])).toEqual(DEFAULT_SETTINGS);
  });

  it('applies stored values', () => {
    const settings = resolveSettings([
      { key: 'weightUnit', value: '"lbs"' },
      { key: 'accent', value: '"lime"' },
      { key: 'defaultRestSeconds', value: '150' },
      { key: 'rpeColumn', value: 'true' },
    ]);
    expect(settings).toEqual({
      ...DEFAULT_SETTINGS,
      weightUnit: 'lbs',
      accent: 'lime',
      defaultRestSeconds: 150,
      rpeColumn: true,
    });
  });

  it('ignores unknown keys, broken JSON and invalid values', () => {
    const settings = resolveSettings([
      { key: 'theme', value: '"light"' },
      { key: 'weightUnit', value: 'lbs' },
      { key: 'accent', value: '"neon"' },
      { key: 'defaultRestSeconds', value: '-5' },
      { key: 'rpeColumn', value: '"yes"' },
      { key: 'toString', value: '1' },
    ]);
    expect(settings).toEqual(DEFAULT_SETTINGS);
  });

  it('does not share state with the defaults', () => {
    const settings = resolveSettings([]);
    settings.weightUnit = 'lbs';
    expect(DEFAULT_SETTINGS.weightUnit).toBe('kg');
  });
});

describe('isValidSetting', () => {
  it('bounds the rest time to whole seconds within an hour', () => {
    expect(isValidSetting('defaultRestSeconds', 0)).toBe(true);
    expect(isValidSetting('defaultRestSeconds', 3600)).toBe(true);
    expect(isValidSetting('defaultRestSeconds', 3601)).toBe(false);
    expect(isValidSetting('defaultRestSeconds', 12.5)).toBe(false);
  });

  it('accepts only known accents and formulas', () => {
    expect(isValidSetting('accent', 'orange')).toBe(true);
    expect(isValidSetting('accent', 'red')).toBe(false);
    expect(isValidSetting('e1rmFormula', 'brzycki')).toBe(true);
    expect(isValidSetting('e1rmFormula', 'lombardi')).toBe(false);
  });
});

describe('isSettingKey', () => {
  it('rejects keys inherited from Object', () => {
    expect(isSettingKey('accent')).toBe(true);
    expect(isSettingKey('constructor')).toBe(false);
  });
});
