import { isValidSetting, resolveSettings, type SettingKey, type Settings } from '@/lib/settings';

import type { Db } from '../database';
import { settings } from '../schema';
import type { DataContext } from './context';

/** All settings, defaults filled in for keys the user never changed. */
export function getSettings(db: Db): Settings {
  return resolveSettings(
    db.select({ key: settings.key, value: settings.value }).from(settings).all(),
  );
}

export function setSetting<K extends SettingKey>(
  ctx: DataContext,
  key: K,
  value: Settings[K],
): void {
  if (!isValidSetting(key, value)) {
    throw new RangeError(`Invalid value for setting ${key}: ${JSON.stringify(value)}`);
  }
  const row = { value: JSON.stringify(value), updatedAt: ctx.now() };
  ctx.db
    .insert(settings)
    .values({ key, ...row })
    .onConflictDoUpdate({ target: settings.key, set: row })
    .run();
}
