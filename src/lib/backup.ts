import { isBackupData, type BackupData } from './backupTables';
import { isInteger, isNumber, isRecord, parseJson } from './guards';

/** Marks a file as a backup of this app. */
const APP = 'irongraph';

/** Turns the tables of one format version into those of the next. */
export type BackupMigration = (data: Record<string, unknown>) => Record<string, unknown>;

/**
 * Steps that bring older backups up to date: the first one upgrades version 1 to 2, the second
 * one 2 to 3, and so on. Append only: files of every past version stay around on phones.
 */
export const BACKUP_MIGRATIONS: readonly BackupMigration[] = [];

/** The version after the last migration, so adding a step raises it. */
const versionAfter = (migrations: readonly BackupMigration[]) => migrations.length + 1;

export type Backup = {
  /** When it was made, UTC ms. */
  createdAt: number;
  data: BackupData;
};

/** The text of a backup file (SPEC §12). */
export const serializeBackup = ({ createdAt, data }: Backup): string =>
  JSON.stringify({
    app: APP,
    schemaVersion: versionAfter(BACKUP_MIGRATIONS),
    createdAt,
    data,
  });

export type ParsedBackup =
  | { ok: true; backup: Backup }
  /** Not a backup or a damaged one, or a backup from a newer version of the app. */
  | { ok: false; problem: 'unreadable' | 'newer' };

const UNREADABLE: ParsedBackup = { ok: false, problem: 'unreadable' };

function migrate(
  data: Record<string, unknown>,
  steps: readonly BackupMigration[],
): Record<string, unknown> | null {
  try {
    return steps.reduce((current, step) => step(current), data);
  } catch {
    // A step may rely on what a damaged file does not have.
    return null;
  }
}

/**
 * Reads the text of a backup file, bringing an older format up to date. Only a complete and
 * consistent backup is returned. Tests pass their own `migrations`.
 */
export function parseBackup(
  text: string,
  migrations: readonly BackupMigration[] = BACKUP_MIGRATIONS,
): ParsedBackup {
  const file = parseJson(text);
  if (!isRecord(file) || file.app !== APP) {
    return UNREADABLE;
  }
  const { schemaVersion, createdAt, data } = file;
  if (!isInteger(schemaVersion) || schemaVersion < 1) {
    return UNREADABLE;
  }
  if (schemaVersion > versionAfter(migrations)) {
    return { ok: false, problem: 'newer' };
  }
  if (!isNumber(createdAt) || !isRecord(data)) {
    return UNREADABLE;
  }
  const current = migrate(data, migrations.slice(schemaVersion - 1));
  return isBackupData(current) ? { ok: true, backup: { createdAt, data: current } } : UNREADABLE;
}

export type BackupSummary = {
  /** Finished workouts. */
  workouts: number;
  plans: number;
  /** When the first and the last of the workouts started, UTC ms; null without any. */
  period: { start: number; end: number } | null;
};

/** What a backup holds, for the user to recognize it before restoring. */
export function summarizeBackup({ workouts, plans }: BackupData): BackupSummary {
  const finished = workouts.filter(({ status }) => status === 'finished');
  return {
    workouts: finished.length,
    plans: plans.length,
    period: finished.reduce<BackupSummary['period']>(
      (period, { startedAt }) => ({
        start: Math.min(period?.start ?? startedAt, startedAt),
        end: Math.max(period?.end ?? startedAt, startedAt),
      }),
      null,
    ),
  };
}
