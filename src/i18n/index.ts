import { en } from './en';

export type TranslationKey = keyof typeof en;

export type TranslationParams = Record<string, string | number>;

/**
 * Returns the UI string for a key, e.g. `t('tabs.dashboard')`. `{name}` placeholders are
 * filled from `params`; a placeholder without a value stays as it is, so a gap is visible.
 */
export function t(key: TranslationKey, params?: TranslationParams): string {
  const text: string = en[key];
  if (params === undefined) {
    return text;
  }
  return text.replace(/\{(\w+)\}/g, (placeholder, name: string) => {
    const value = params[name];
    return value === undefined ? placeholder : String(value);
  });
}

/** Keys with a `.one` and an `.other` form, named without the suffix, e.g. `exercises.count`. */
export type PluralKey = {
  [K in TranslationKey]: K extends `${infer Base}.other`
    ? `${Base}.one` extends TranslationKey
      ? Base
      : never
    : never;
}[TranslationKey];

/** The singular or plural form for `count`, with `{count}` filled in. */
export function tCount(key: PluralKey, count: number): string {
  const form: TranslationKey = count === 1 ? `${key}.one` : `${key}.other`;
  return t(form, { count });
}
