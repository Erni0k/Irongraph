import { File } from 'expo-file-system';
// The newer `Directory` API lists folders and creates files synchronously, which would freeze the
// app during a backup. These calls do the same off the JS thread. They only work in folders on
// the phone itself or its SD card, so a folder is tried out before it is taken.
import { StorageAccessFramework as Saf } from 'expo-file-system/legacy';

import { expiredBackups, folderDocumentUri } from '@/lib/backupFiles';

/** Files copied through other apps may lose their JSON type. */
const PICKED_TYPES = ['application/json', 'application/octet-stream', 'text/plain'];

/** Makes the system picker open in a folder that was chosen before. */
const openIn = (folderUri: string | null) =>
  folderUri === null ? undefined : folderDocumentUri(folderUri);

/** Lets the user choose a folder, with access that lasts; null when none was chosen. */
export async function pickFolder(current: string | null): Promise<string | null> {
  try {
    const result = await Saf.requestDirectoryPermissionsAsync(openIn(current));
    return result.granted ? result.directoryUri : null;
  } catch (error) {
    // For one, a second tap while the picker is already opening.
    console.warn('Choosing a folder failed', error);
    return null;
  }
}

export const isFolderUsable = (folderUri: string): Promise<boolean> =>
  Saf.readDirectoryAsync(folderUri).then(
    () => true,
    () => false,
  );

/** Writes a new file; when that fails, no half-written one stays behind. */
export async function writeBackupFile(folderUri: string, name: string, text: string) {
  const uri = await Saf.createFileAsync(folderUri, name, 'application/json');
  try {
    await Saf.writeAsStringAsync(uri, text);
  } catch (error) {
    await Saf.deleteAsync(uri, { idempotent: true }).catch(() => {});
    throw error;
  }
}

export async function deleteExpiredBackups(folderUri: string) {
  for (const uri of expiredBackups(await Saf.readDirectoryAsync(folderUri))) {
    await Saf.deleteAsync(uri, { idempotent: true });
  }
}

/** Lets the user choose a file and reads it; null when they changed their mind. */
export async function pickFileText(folderUri: string | null): Promise<string | null> {
  const { result } = await File.pickFileAsync({
    mimeTypes: PICKED_TYPES,
    initialUri: openIn(folderUri),
  });
  return result === null ? null : result.text();
}
