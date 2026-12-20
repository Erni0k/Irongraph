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
} as const;

export type AccentName = keyof typeof accents;

export const DEFAULT_ACCENT: AccentName = 'off';
