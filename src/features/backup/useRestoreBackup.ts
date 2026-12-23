import { useState } from 'react';
import { Alert } from 'react-native';

import { bundledLibrary } from '@/db/bundledLibrary';
import { data } from '@/db/client';
import { getBackupStatus } from '@/db/repositories/backup';
import { restoreBackupData } from '@/db/restore';
import { workoutActions, workoutStore } from '@/features/workout/workoutStore';
import { t, tCount } from '@/i18n';
import { dayText, momentText } from '@/i18n/dates';
import { joinDetails } from '@/i18n/labels';
import { parseBackup, summarizeBackup, type Backup, type ParsedBackup } from '@/lib/backup';
import { dayOf } from '@/lib/calendar';

import { pickBackupText } from './backupStorage';

/** Null when no file was chosen. A file that cannot be read is as good as a damaged one. */
async function pickBackup(): Promise<ParsedBackup | null> {
  try {
    const text = await pickBackupText(getBackupStatus(data.db).folderUri);
    return text === null ? null : parseBackup(text);
  } catch (error) {
    console.warn('Reading a backup failed', error);
    return { ok: false, problem: 'unreadable' };
  }
}

/** What the backup holds and what restoring it does, line by line. */
function confirmationText({ createdAt, data: content }: Backup): string {
  const { workouts, plans, period } = summarizeBackup(content);
  const lines = [
    t('backup.madeAt', { when: momentText(createdAt) }),
    joinDetails([tCount('backup.workouts', workouts), tCount('backup.plans', plans)]),
  ];
  if (period !== null) {
    const start = dayText(dayOf(period.start));
    const end = dayText(dayOf(period.end));
    lines.push(t('common.dateRange', { start, end }));
  }
  lines.push('', t('backup.restoreWarning'));
  if (workoutStore.getState().workout !== null) {
    lines.push(t('backup.restoreActiveWorkout'));
  }
  return lines.join('\n');
}

/** Restores a backup file: choose it, check it, confirm, and replace everything (SPEC §12). */
export function useRestoreBackup() {
  const [restoring, setRestoring] = useState(false);

  const replaceData = async (backup: Backup) => {
    setRestoring(true);
    // Writing blocks the app for a moment, so let it show first that it is busy.
    await new Promise(requestAnimationFrame);
    try {
      await restoreBackupData(data, bundledLibrary, backup.data);
    } catch (error) {
      console.warn('Restore failed', error);
      Alert.alert(t('backup.restoreFailedTitle'), t('backup.restoreFailedMessage'));
      return;
    } finally {
      setRestoring(false);
    }
    workoutActions.resume();
    Alert.alert(t('backup.restoredTitle'), t('backup.restoredMessage'));
  };

  const restore = async () => {
    const parsed = await pickBackup();
    if (parsed === null) {
      return;
    }
    if (!parsed.ok) {
      Alert.alert(t(`backup.${parsed.problem}Title`), t(`backup.${parsed.problem}Message`));
      return;
    }
    const { backup } = parsed;
    Alert.alert(t('backup.restoreTitle'), confirmationText(backup), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('backup.restoreConfirm'),
        style: 'destructive',
        onPress: () => void replaceData(backup),
      },
    ]);
  };

  return { restoring, restore };
}
