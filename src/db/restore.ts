import type { BackupData } from '@/lib/backupTables';
import type { LibrarySource } from '@/lib/exerciseLibrary';

import { replaceBackupData } from './repositories/backup';
import { inTransaction, type DataContext } from './repositories/context';
import { seedLibrary } from './seed';

/**
 * Replaces all of the user's data with that of a backup, or changes nothing if any of it is
 * refused. Library exercises that the backup is too old to have are added again. The caller must
 * reload the live workout, which the backup replaces as well.
 */
export async function restoreBackupData(
  ctx: DataContext,
  source: LibrarySource,
  data: BackupData,
): Promise<void> {
  const library = await source.load();
  inTransaction(ctx, (tx) => {
    replaceBackupData(tx.db, data);
    seedLibrary(tx, library, source.version);
  });
}
