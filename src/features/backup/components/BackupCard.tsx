import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { t } from '@/i18n';
import { momentText } from '@/i18n/dates';
import { documentPath, KEPT_BACKUPS } from '@/lib/backupFiles';
import { Button, Card, Text, ValueRow } from '@/ui';
import { spacing } from '@/ui/theme';

import { backUp, chooseBackupFolder, useBackupStatus } from '../backups';
import { useRestoreBackup } from '../useRestoreBackup';
import { BackupFailedNotice } from './BackupFailedNotice';

/** The backup folder, the last backup, and backing up or restoring by hand (SPEC §11). */
export function BackupCard() {
  const { folderUri, lastBackupAt } = useBackupStatus();
  const [backingUp, setBackingUp] = useState(false);
  const { restoring, restore } = useRestoreBackup();
  const busy = backingUp || restoring;

  const backUpNow = async () => {
    setBackingUp(true);
    try {
      await backUp();
    } finally {
      setBackingUp(false);
    }
  };

  return (
    <Card style={styles.card}>
      <Text variant="headline">{t('backup.title')}</Text>
      <Text variant="caption" tone="tertiary">
        {folderUri === null
          ? t('backup.chooseFolderHint')
          : t('backup.automaticHint', { count: KEPT_BACKUPS })}
      </Text>
      <ValueRow
        label={t('backup.folder')}
        value={folderUri === null ? t('backup.chooseFolder') : documentPath(folderUri)}
        onPress={() => void chooseBackupFolder()}
      />
      <ValueRow
        label={t('backup.last')}
        value={lastBackupAt === null ? t('backup.never') : momentText(lastBackupAt)}
      />
      <BackupFailedNotice />
      <Button
        label={t(backingUp ? 'backup.backingUp' : 'backup.backUpNow')}
        onPress={() => void backUpNow()}
        disabled={busy || folderUri === null}
      />
      <Button
        label={t(restoring ? 'backup.restoring' : 'backup.restore')}
        variant="plain"
        onPress={() => void restore()}
        disabled={busy}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm,
  },
});
