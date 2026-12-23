import { pad2 } from './duration';
import { isBoolean, isNumber, isRecord, isText, nullable, parseJson } from './guards';

/** Backups that stay in the folder; older ones are deleted (SPEC §12). */
export const KEPT_BACKUPS = 10;

/** `irongraph-2026-01-05_18-30-00.json`, in local time, so that names sort by age (save for clock changes). */
export function backupFileName(time: number): string {
  const date = new Date(time);
  const day = [date.getFullYear(), pad2(date.getMonth() + 1), pad2(date.getDate())];
  const clock = [date.getHours(), date.getMinutes(), date.getSeconds()].map(pad2);
  return `irongraph-${day.join('-')}_${clock.join('-')}.json`;
}

/** The number in brackets is what Android adds when the name is taken. */
const BACKUP_FILE_NAME = /^irongraph-\d{4}-\d\d-\d\d_\d\d-\d\d-\d\d( \(\d+\))?\.json$/;

const lastSegment = (path: string) => path.slice(path.lastIndexOf('/') + 1);

/**
 * The path within its storage that a Storage Access Framework URI of a file or folder stands
 * for. It is the last segment, escaped as a whole:
 * `content://…/tree/primary%3AGym/document/primary%3AGym%2Fa.json` is `Gym/a.json`.
 */
export const documentPath = (uri: string): string => {
  const id = decodeURIComponent(lastSegment(uri));
  return id.slice(id.indexOf(':') + 1);
};

/** A chosen folder as a document, the only form the system picker can open in. */
export const folderDocumentUri = (folderUri: string): string =>
  `${folderUri}/document/${lastSegment(folderUri)}`;

/** The files of a folder to delete so that the latest backups stay; never anything else. */
export const expiredBackups = (uris: readonly string[]): string[] =>
  uris
    .map((uri) => ({ uri, name: lastSegment(documentPath(uri)) }))
    .filter(({ name }) => BACKUP_FILE_NAME.test(name))
    .sort((a, b) => (a.name < b.name ? 1 : -1))
    .slice(KEPT_BACKUPS)
    .map(({ uri }) => uri);

/** Where backups go on this phone and how the last one went. */
export type BackupStatus = {
  /** The chosen folder as a Storage Access Framework URI; null before one was chosen. */
  folderUri: string | null;
  /** When the last backup was written to that folder, UTC ms. */
  lastBackupAt: number | null;
  /** The latest attempt did not work. */
  failed: boolean;
};

const NO_BACKUPS: BackupStatus = { folderUri: null, lastBackupAt: null, failed: false };

/** Reads the stored status; anything unreadable counts as no folder chosen. */
export function parseBackupStatus(text: string | null): BackupStatus {
  const value = parseJson(text ?? 'null');
  if (!isRecord(value)) {
    return NO_BACKUPS;
  }
  const { folderUri, lastBackupAt, failed } = value;
  return nullable(isText)(folderUri) && nullable(isNumber)(lastBackupAt) && isBoolean(failed)
    ? { folderUri, lastBackupAt, failed }
    : NO_BACKUPS;
}
