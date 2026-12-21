import { parseLibrary, type LibrarySource } from '@/lib/exerciseLibrary';

import libraryVersion from '../../assets/data/exercises.version.json';

/**
 * The exercise library shipped in this build. The version file is tiny and read on every
 * launch; the data file is only evaluated when the seed needs it.
 */
export const bundledLibrary: LibrarySource = {
  version: libraryVersion.version,
  load: async () => parseLibrary((await import('../../assets/data/exercises.json')).default),
};
