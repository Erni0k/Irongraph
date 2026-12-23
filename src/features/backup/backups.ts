import { FolderX } from 'lucide-react-native';

import { data } from '@/db/client';
import { getBackupStatus, readBackupData, updateBackupStatus } from '@/db/repositories/backup';
import { appMeta } from '@/db/schema';
import { useLiveRead } from '@/db/useLiveRead';
import { t } from '@/i18n';
import { serializeBackup } from '@/lib/backup';
import { backupFileName, type BackupStatus } from '@/lib/backupFiles';
import { showDialog } from '@/ui';

import { deleteExpiredBackups, isFolderUsable, pickFolder, writeBackupFile } from './backupStorage';

const STATUS_TABLES = [appMeta];

export const useBackupStatus = (): BackupStatus =>
  useLiveRead(() => getBackupStatus(data.db), STATUS_TABLES, []);

async function writeBackup(): Promise<void> {
  const { folderUri } = getBackupStatus(data.db);
  if (folderUri === null) {
    return;
  }
  const createdAt = data.now();
  try {
    const text = serializeBackup({ createdAt, data: readBackupData(data.db) });
    await writeBackupFile(folderUri, backupFileName(createdAt), text);
  } catch (error) {
    console.warn('Backup failed', error);
    updateBackupStatus(data.db, { failed: true });
    return;
  }
  updateBackupStatus(data.db, { lastBackupAt: createdAt, failed: false });
  // The new backup is safe. Old ones that cannot be deleted now get another try next time.
  await deleteExpiredBackups(folderUri).catch(() => {});
}

let queue: Promise<void> = Promise.resolve();

/** Runs `work` once everything queued before it is over, so the status has one writer at a time. */
function enqueue(work: () => Promise<void>): Promise<void> {
  const done = queue.then(work);
  queue = done.catch(() => {});
  return done;
}

/**
 * Backs everything up to the chosen folder, if there is one. How it went shows in
 * `useBackupStatus`.
 */
export const backUp = (): Promise<void> => enqueue(writeBackup);

/** The automatic backup (SPEC §12). It waits until the summary of the workout is on screen. */
export function backUpWhenIdle(): void {
  requestIdleCallback(() => void backUp());
}

/** Asks for the folder that backups go to, and repeats a backup that did not work before. */
export async function chooseBackupFolder(): Promise<void> {
  const chosen = await pickFolder(getBackupStatus(data.db).folderUri);
  if (chosen === null) {
    return;
  }
  if (!(await isFolderUsable(chosen))) {
    showDialog({
      icon: FolderX,
      title: t('backup.folderUnusableTitle'),
      message: t('backup.folderUnusableMessage'),
    });
    return;
  }
  await enqueue(async () => {
    const { folderUri, lastBackupAt } = getBackupStatus(data.db);
    updateBackupStatus(data.db, {
      folderUri: chosen,
      lastBackupAt: chosen === folderUri ? lastBackupAt : null,
    });
  });
  if (getBackupStatus(data.db).failed) {
    await backUp();
  }
}
