import { Directory, File, Paths } from 'expo-file-system';

import { animationFileName } from '@/lib/exerciseMedia';
import { unpack } from '@/lib/mediaPack';

/**
 * Android's folder for files to leave out of its cloud backup. That one stops for the whole app
 * above 25 MB, which the animations alone exceed, and would then miss the workouts as well.
 */
const NO_BACKUP = 'no_backup';
const CURRENT_FOLDER = 'exercise-animations';
/** Where new animations go until all of them are there. */
const INCOMING_FOLDER = 'exercise-animations-incoming';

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

async function unpackInto(
  target: Directory,
  packFile: File,
  onProgress: (fraction: number) => void,
) {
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

/** An empty folder for new animations, without what an interrupted attempt left there. */
function createIncomingFolder(): Directory {
  deleteIfPresent(folder(INCOMING_FOLDER));
  // Folders outside of `Paths.document` can only be made one by one, from the one they are in.
  return Paths.document.parentDirectory.createDirectory(NO_BACKUP).createDirectory(INCOMING_FOLDER);
}

/** Replaces the animations on this phone with those of a pack, once all of them are unpacked. */
export async function replaceAnimations(packFile: File, onProgress: (fraction: number) => void) {
  const incoming = createIncomingFolder();
  try {
    await unpackInto(incoming, packFile, onProgress);
    deleteIfPresent(folder(CURRENT_FOLDER));
    incoming.rename(CURRENT_FOLDER);
  } finally {
    deleteIfPresent(folder(INCOMING_FOLDER));
  }
}
