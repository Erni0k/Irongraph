import { data } from '@/db/client';
import { getSettings, setSetting } from '@/db/repositories/settings';
import { settings as settingsTable } from '@/db/schema';
import { useLiveRead } from '@/db/useLiveRead';
import type { SettingKey, Settings } from '@/lib/settings';

const TABLES = [settingsTable];
const readSettings = () => getSettings(data.db);

/** All settings, live: components re-render when any setting changes. */
export function useSettings(): Settings {
  return useLiveRead(readSettings, TABLES, []);
}

/** One setting and its setter, e.g. `const [unit, setUnit] = useSetting('weightUnit')`. */
export function useSetting<K extends SettingKey>(
  key: K,
): [Settings[K], (value: Settings[K]) => void] {
  const value = useSettings()[key];
  return [value, (next) => setSetting(data, key, next)];
}
