/**
 * Packs the exercise animations into one file, to add them in the settings of the app without a
 * download on the phone. The animations belong to Gym visual (https://gymvisual.com/) and come from
 * the dataset named in assets/data/exercise-media.json, which grants no rights to them. That is why
 * they are not part of this repository or of the app, and why the .gitignore of the project lists
 * the folder this script writes to.
 *
 * Usage: node scripts/build-exercise-media.ts
 *
 * Not an npm script: that would change the runtime version of the app and keep updates from
 * reaching the installed builds. Runs on Node's built-in type stripping (Node 22.18+). Animations
 * downloaded before are not downloaded again.
 *
 * assets/data/exercise-media.json is made by hand: it only lists animations that show the same
 * movement with the same equipment as the exercise.
 */
import { existsSync } from 'node:fs';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { ANIMATION_DOWNLOADS, type AnimationDownload } from '../src/lib/exerciseMedia.ts';
import { pack } from '../src/lib/mediaPack.ts';
import { forEachParallel } from '../src/lib/parallel.ts';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUTPUT_DIR = path.join(ROOT, 'exercise-media');
const DOWNLOAD_DIR = path.join(OUTPUT_DIR, 'videos');
const OUTPUT = path.join(OUTPUT_DIR, 'irongraph-animations.bin');
const PARALLEL_DOWNLOADS = 12;

const localPath = (name: string) => path.join(DOWNLOAD_DIR, name);

async function download({ name, url }: AnimationDownload) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Download of ${name} failed: ${response.status} ${response.statusText}`);
  }
  // Renamed once complete, so an interrupted run leaves no half file that looks downloaded.
  const partial = `${localPath(name)}.part`;
  await writeFile(partial, Buffer.from(await response.arrayBuffer()));
  await rename(partial, localPath(name));
}

await mkdir(DOWNLOAD_DIR, { recursive: true });
const missing = ANIMATION_DOWNLOADS.filter(({ name }) => !existsSync(localPath(name)));
await forEachParallel(missing, PARALLEL_DOWNLOADS, download);

const files = await Promise.all(
  ANIMATION_DOWNLOADS.map(async ({ name }) => ({ name, bytes: await readFile(localPath(name)) })),
);
const packed = pack(files);
await writeFile(OUTPUT, packed);

console.log(
  `Packed ${files.length} animations (${Math.round(packed.length / 1e6)} MB) into ${OUTPUT}`,
);
