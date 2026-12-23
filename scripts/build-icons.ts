/**
 * Renders the app icon from its SVG sources in assets/icon:
 * - mark.png: the mark alone, for the adaptive icon, the themed icon and the splash screen,
 * - background.png: the background of the adaptive icon,
 * - icon.png: both together, for places without adaptive icons.
 *
 * Usage: npm run assets:icons, then commit the result. A new icon needs a new build.
 * Runs on Node's built-in type stripping (Node 22.18+).
 */
import { Resvg } from '@resvg/resvg-js';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ICON_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'icon');
const SIZE_PX = 1024;
/** The part of the 108-unit adaptive canvas that a launcher shows, whatever its mask. */
const VISIBLE_VIEW_BOX = '18 18 72 72';

const readSource = (name: string) => readFile(path.join(ICON_DIR, name), 'utf8');

async function render(svg: string, name: string) {
  const image = new Resvg(svg, { fitTo: { mode: 'width', value: SIZE_PX } }).render();
  await writeFile(path.join(ICON_DIR, name), image.asPng());
  console.log(`Wrote ${name}`);
}

const [mark, background] = await Promise.all([
  readSource('mark.svg'),
  readSource('background.svg'),
]);

await render(mark, 'mark.png');
await render(background, 'background.png');
await render(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VISIBLE_VIEW_BOX}">${background}${mark}</svg>`,
  'icon.png',
);
