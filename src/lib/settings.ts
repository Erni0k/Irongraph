import { isOneOf } from './guards';
import { WEIGHT_UNITS, type WeightUnit } from './units';

export const E1RM_FORMULAS = ['epley', 'brzycki'] as const;
export type E1rmFormula = (typeof E1RM_FORMULAS)[number];

/** Accent colors (SPEC §11); `off` keeps the UI monochrome. Colors live in the theme. */
export const ACCENT_NAMES = ['off', 'lime', 'orange', 'cyan', 'pink', 'violet'] as const;
export type AccentName = (typeof ACCENT_NAMES)[number];

/** Every user setting (SPEC §11). Backup and import entries are added with their sections. */
export type Settings = {
  weightUnit: WeightUnit;
  e1rmFormula: E1rmFormula;
  accent: AccentName;
  /** Rest after a set when neither the plan nor the exercise sets one. */
  defaultRestSeconds: number;
  rpeColumn: boolean;
  restEndSound: boolean;
  keepScreenAwake: boolean;
};

export type SettingKey = keyof Settings;

export const DEFAULT_SETTINGS: Readonly<Settings> = {
  weightUnit: 'kg',
  e1rmFormula: 'epley',
  accent: 'off',
  defaultRestSeconds: 90,
  rpeColumn: false,
  restEndSound: false,
  keepScreenAwake: false,
};

/** Longest rest the app accepts, so a typo cannot start a day-long timer. */
export const MAX_REST_SECONDS = 60 * 60;

const isRestSeconds = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= MAX_REST_SECONDS;

const isBoolean = (value: unknown): value is boolean => typeof value === 'boolean';

const validators: { [K in SettingKey]: (value: unknown) => value is Settings[K] } = {
  weightUnit: (value) => isOneOf(WEIGHT_UNITS, value),
  e1rmFormula: (value) => isOneOf(E1RM_FORMULAS, value),
  accent: (value) => isOneOf(ACCENT_NAMES, value),
  defaultRestSeconds: isRestSeconds,
  rpeColumn: isBoolean,
  restEndSound: isBoolean,
  keepScreenAwake: isBoolean,
};

export function isSettingKey(key: string): key is SettingKey {
  return Object.prototype.hasOwnProperty.call(validators, key);
}

export function isValidSetting<K extends SettingKey>(key: K, value: unknown): value is Settings[K] {
  return validators[key](value);
}

/**
 * Builds the full settings object from stored `key → JSON` rows. Unknown keys, unreadable JSON
 * and out-of-range values fall back to the defaults, so a bad row can never break the app.
 */
export function resolveSettings(rows: readonly { key: string; value: string }[]): Settings {
  const settings: Settings = { ...DEFAULT_SETTINGS };
  for (const { key, value } of rows) {
    if (!isSettingKey(key)) {
      continue;
    }
    const parsed = parseJson(value);
    if (isValidSetting(key, parsed)) {
      assign(settings, key, parsed);
    }
  }
  return settings;
}

function assign<K extends SettingKey>(settings: Settings, key: K, value: Settings[K]) {
  settings[key] = value;
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}
