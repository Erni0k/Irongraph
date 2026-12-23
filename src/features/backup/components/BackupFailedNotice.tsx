import { FolderX } from 'lucide-react-native';

import { t } from '@/i18n';
import { Notice } from '@/ui';

import { chooseBackupFolder, useBackupStatus } from '../backups';

/** A quiet line after a backup that did not work; a tap asks for the folder again. */
export function BackupFailedNotice() {
  if (!useBackupStatus().failed) {
    return null;
  }
  return (
    <Notice icon={FolderX} message={t('backup.failed')} onPress={() => void chooseBackupFolder()} />
  );
}
