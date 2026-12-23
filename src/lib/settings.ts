import { isBoolean, isInteger, oneOf, parseJson, type Check } from './guards';
import { WEIGHT_UNITS, type WeightUnit } from './units';

export const E1RM_FORMULAS = ['epley', 'brzycki'] as const;
export type E1rmFormula = (typeof E1RM_FORMULAS)[number];

/** Accent colors (SPEC §11); `off` keeps the UI monochrome. Colors live in the theme. */
export const ACCENT_NAMES = ['off', 'lime', 'orange', 'cyan', 'pink', 'violet'] as const;
export type AccentName = (typeof ACCENT_NAMES)[number];

/** Every user setting (SPEC §11). */
export type Settings = {
  weightUnit: WeightUnit;
  e1rmFormula: E1rmFormula;
  accent: AccentName;
  /** Rest after a set when neither the plan nor the exercise sets one. */
  defaultRestSeconds: number;
  rpeColumn: boolean;
  /** When a set is ticked off and when the workout is finished. */
  workoutSounds: boolean;
  restEndSound: boolean;
  keepScreenAwake: boolean;
};

export type SettingKey = keyof Settings;

/** The settings that are a switch. */
export type SwitchKey = {
  [K in SettingKey]: Settings[K] extends boolean ? K : never;
}[SettingKey];

export const DEFAULT_SETTINGS: Readonly<Settings> = {
  weightUnit: 'kg',
  e1rmFormula: 'epley',
  accent: 'off',
  defaultRestSeconds: 90,
  rpeColumn: false,
  workoutSounds: true,
  restEndSound: false,
  keepScreenAwake: false,
};

/** Longest rest the app accepts, so a typo cannot start a day-long timer. */
export const MAX_REST_SECONDS = 60 * 60;

const isRestSeconds = (value: unknown): value is number =>
  isInteger(value) && value >= 0 && value <= MAX_REST_SECONDS;

const validators: { [K in SettingKey]: Check<Settings[K]> } = {
  weightUnit: oneOf(WEIGHT_UNITS),
  e1rmFormula: oneOf(E1RM_FORMULAS),
  accent: oneOf(ACCENT_NAMES),
  defaultRestSeconds: isRestSeconds,
  rpeColumn: isBoolean,
  workoutSounds: isBoolean,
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
