import { DEFAULT_SETTINGS, type AccentName } from '@/lib/settings';

/**
 * Accent colors are used only for records and the active set (SPEC §11).
 * `off` keeps the UI purely monochrome.
 */
export const accents = {
  off: '#FFFFFF',
  lime: '#C6F432',
  orange: '#FF8A3D',
  cyan: '#4FD8EB',
  pink: '#FF5C8A',
  violet: '#A78BFA',
} as const satisfies Record<AccentName, string>;

/** Accent used before settings can be read, e.g. on the startup error screen. */
export const DEFAULT_ACCENT = DEFAULT_SETTINGS.accent;
