/**
 * Packs the exercise animations into one file for the phone, where the app adds them from its
 * settings. The animations belong to Gym visual (https://gymvisual.com/) and come from the
 * dataset named in assets/data/exercise-media.json, which grants no rights to them. That is why
 * they are not part of this repository or of the app, and why this script makes git ignore the
 * folder it writes to.
 *
 * Usage: node scripts/build-exercise-media.ts
 *
 * Neither an npm script nor an entry in the .gitignore of the project: both would change the
 * runtime version of the app and keep updates from reaching the installed builds. Runs on Node's
 * built-in type stripping (Node 22.18+). Animations downloaded before are not downloaded again.
 *
 * assets/data/exercise-media.json is made by hand: it only lists animations that show the same
 * movement with the same equipment as the exercise.
 */
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import media from '../assets/data/exercise-media.json' with { type: 'json' };
import { pack, type MediaFile } from '../src/lib/mediaPack.ts';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUTPUT_DIR = path.join(ROOT, 'exercise-media');
const DOWNLOAD_DIR = path.join(OUTPUT_DIR, 'videos');
const OUTPUT = path.join(OUTPUT_DIR, 'irongraph-animations.bin');
const PARALLEL_DOWNLOADS = 12;

const { repository, revision, animations } = media;
const names = [...new Set(Object.values(animations))].sort();

async function download(name: string): Promise<Buffer> {
  const url = `https://raw.githubusercontent.com/${repository}/${revision}/videos/${name}`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Download of ${name} failed: ${response.status} ${response.statusText}`);
  }
  const bytes = Buffer.from(await response.arrayBuffer());
  // Renamed once complete, so an interrupted run leaves no half file that looks downloaded.
  const target = path.join(DOWNLOAD_DIR, name);
  await writeFile(`${target}.part`, bytes);
  await rename(`${target}.part`, target);
  return bytes;
}

const load = (name: string) => readFile(path.join(DOWNLOAD_DIR, name)).catch(() => download(name));

await mkdir(DOWNLOAD_DIR, { recursive: true });
await writeFile(path.join(OUTPUT_DIR, '.gitignore'), '*\n');

const files: MediaFile[] = [];
while (files.length < names.length) {
  const next = names.slice(files.length, files.length + PARALLEL_DOWNLOADS);
  files.push(...(await Promise.all(next.map(async (name) => ({ name, bytes: await load(name) })))));
}
const packed = pack(files);
await writeFile(OUTPUT, packed);

console.log(
  `Packed ${files.length} animations for ${Object.keys(animations).length} exercises ` +
    `(${Math.round(packed.length / 1e6)} MB) into ${OUTPUT}`,
);
