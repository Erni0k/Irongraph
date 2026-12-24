import { Directory, File, Paths } from 'expo-file-system';

import {
  ANIMATION_DOWNLOADS,
  animationFileName,
  type AnimationDownload,
} from '@/lib/exerciseMedia';
import { unpack } from '@/lib/mediaPack';
import { forEachParallel } from '@/lib/parallel';

/**
 * Android's folder for files to leave out of its cloud backup. That one stops for the whole app
 * above 25 MB, which the animations alone exceed, and would then miss the workouts as well.
 */
const NO_BACKUP = 'no_backup';
const CURRENT_FOLDER = 'exercise-animations';
/** Where new animations go until all of them are there. */
const INCOMING_FOLDER = 'exercise-animations-incoming';

const PARALLEL_DOWNLOADS = 8;
/** With this many files, a short loss of connection must not undo all others. */
const DOWNLOAD_ATTEMPTS = 3;
const RETRY_AFTER_MS = 2000;

/** Told how much is done, from 0 to 1. */
export type OnProgress = (fraction: number) => void;

const folder = (name: string) => new Directory(Paths.document.parentDirectory, NO_BACKUP, name);

function deleteIfPresent(directory: Directory) {
  if (directory.exists) {
    directory.delete();
  }
}

/** The animation of a library exercise, if there is one and it was added to this phone. */
export function animationUri(libraryId: string | null): string | null {
  const name = animationFileName(libraryId);
  if (name === null) {
    return null;
  }
  const file = new File(folder(CURRENT_FOLDER), name);
  return file.exists ? file.uri : null;
}

/** Whether animations were added to this phone; they are always added all together. */
export const hasAnimations = (): boolean => folder(CURRENT_FOLDER).exists;

async function unpackInto(target: Directory, packFile: File, onProgress: OnProgress) {
  const handle = packFile.open();
  try {
    await unpack(
      (length) => handle.readBytes(length),
      async ({ name, bytes }, fraction) => {
        await target.createFile(name, 'image/gif').write(bytes);
        onProgress(fraction);
      },
    );
  } finally {
    handle.close();
  }
}

async function downloadFile({ name, url }: AnimationDownload, target: Directory) {
  // Outside of `Paths.document`, downloads may only go to a file that exists.
  const file = target.createFile(name, 'image/gif');
  for (let attempt = 1; ; attempt += 1) {
    try {
      await File.downloadFileAsync(url, file, { idempotent: true });
      return;
    } catch (error) {
      if (attempt === DOWNLOAD_ATTEMPTS) {
        throw error;
      }
      await new Promise((resolve) => setTimeout(resolve, RETRY_AFTER_MS));
    }
  }
}

async function downloadInto(target: Directory, onProgress: OnProgress) {
  let done = 0;
  await forEachParallel(ANIMATION_DOWNLOADS, PARALLEL_DOWNLOADS, async (item) => {
    await downloadFile(item, target);
    done += 1;
    onProgress(done / ANIMATION_DOWNLOADS.length);
  });
}

/** An empty folder for new animations, without what an interrupted attempt left there. */
function createIncomingFolder(): Directory {
  deleteIfPresent(folder(INCOMING_FOLDER));
  // Folders outside of `Paths.document` can only be made one by one, from the one they are in.
  return Paths.document.parentDirectory.createDirectory(NO_BACKUP).createDirectory(INCOMING_FOLDER);
}

/** Replaces the animations on this phone with what `fill` puts in a folder, once all are there. */
async function replaceAnimations(fill: (incoming: Directory) => Promise<void>) {
  const incoming = createIncomingFolder();
  try {
    await fill(incoming);
    deleteIfPresent(folder(CURRENT_FOLDER));
    incoming.rename(CURRENT_FOLDER);
  } finally {
    deleteIfPresent(folder(INCOMING_FOLDER));
  }
}

export const unpackAnimations = (packFile: File, onProgress: OnProgress) =>
  replaceAnimations((incoming) => unpackInto(incoming, packFile, onProgress));

export const downloadAnimations = (onProgress: OnProgress) =>
  replaceAnimations((incoming) => downloadInto(incoming, onProgress));
