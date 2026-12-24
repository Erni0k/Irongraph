import { colors } from './colors';

/** Relative luminance of a six-digit hex color (WCAG 2). */
function luminance(hex: string): number {
  const [red, green, blue] = [1, 3, 5]
    .map((start) => parseInt(hex.slice(start, start + 2), 16) / 255)
    .map((value) => (value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
  return 0.2126 * red! + 0.7152 * green! + 0.0722 * blue!;
}

function contrast(a: string, b: string): number {
  const [dark, light] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (light! + 0.05) / (dark! + 0.05);
}

const SURFACES = [
  'background',
  'surface',
  'surfaceRaised',
  'surfacePressed',
  'tileGradientTop',
  'tileGradientBottom',
] as const;

describe('colors', () => {
  it.each(['textPrimary', 'textSecondary', 'textTertiary'] as const)(
    'keep %s readable on every surface',
    (text) => {
      for (const surface of SURFACES) {
        expect(contrast(colors[text], colors[surface])).toBeGreaterThanOrEqual(4.5);
      }
    },
  );
});
