import { en } from './en';

export type TranslationKey = keyof typeof en;

/** Returns the UI string for a key, e.g. `t('tabs.dashboard')`. */
export function t(key: TranslationKey): string {
  return en[key];
}
