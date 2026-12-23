import {
  backupFileName,
  documentPath,
  expiredBackups,
  folderDocumentUri,
  KEPT_BACKUPS,
  parseBackupStatus,
} from './backupFiles';

const TREE = 'content://com.android.externalstorage.documents/tree/primary%3AGym%2FLog';
const uriOf = (name: string) => `${TREE}/document/${encodeURIComponent(`primary:Gym/Log/${name}`)}`;

/** Names of `count` backups, one a day from 1 January on. */
const dailyNames = (count: number) =>
  Array.from({ length: count }, (_, index) =>
    backupFileName(new Date(2026, 0, index + 1, 18, 30).getTime()),
  );

describe('backupFileName', () => {
  it('holds the local date and time', () => {
    expect(backupFileName(new Date(2026, 0, 5, 7, 4, 9).getTime())).toBe(
      'irongraph-2026-01-05_07-04-09.json',
    );
  });
});

describe('expiredBackups', () => {
  it('keeps the latest backups, in whatever order the folder lists them', () => {
    const uris = dailyNames(KEPT_BACKUPS + 2).map(uriOf);
    const shuffled = [...uris.slice(5), ...uris.slice(0, 5).reverse()];
    expect(expiredBackups(shuffled).sort()).toEqual(uris.slice(0, 2));
    expect(expiredBackups(uris.slice(2))).toEqual([]);
  });

  it('never touches other files', () => {
    const others = [
      'holiday.jpg',
      'irongraph.json',
      'irongraph-notes.json',
      'my irongraph-2020-01-01_00-00-00.json',
      'irongraph-2020-01-01_00-00-00.json.bak',
    ];
    const uris = [...others, ...dailyNames(KEPT_BACKUPS)].map(uriOf);
    expect(expiredBackups(uris)).toEqual([]);
  });

  it('counts a backup that Android had to rename', () => {
    const oldest = uriOf('irongraph-2020-01-01_00-00-00 (1).json');
    expect(expiredBackups([oldest, ...dailyNames(KEPT_BACKUPS).map(uriOf)])).toEqual([oldest]);
  });
});

describe('folder and file URIs', () => {
  it('reads the path within the storage', () => {
    expect(documentPath(TREE)).toBe('Gym/Log');
    expect(documentPath(uriOf('a.json'))).toBe('Gym/Log/a.json');
    expect(documentPath('content://a/tree/1A2B-3C4D%3AKopie%20zapasowe')).toBe('Kopie zapasowe');
  });

  it('points the picker at the document of a folder', () => {
    expect(folderDocumentUri(TREE)).toBe(`${TREE}/document/primary%3AGym%2FLog`);
    expect(documentPath(folderDocumentUri(TREE))).toBe('Gym/Log');
  });
});

describe('parseBackupStatus', () => {
  it('reads a stored status', () => {
    const status = { folderUri: TREE, lastBackupAt: 5, failed: true };
    expect(parseBackupStatus(JSON.stringify(status))).toEqual(status);
  });

  it.each([null, '{oops', '[]', '{"folderUri":5,"lastBackupAt":null,"failed":false}'])(
    'counts %s as no folder chosen',
    (text) => {
      expect(parseBackupStatus(text)).toEqual({
        folderUri: null,
        lastBackupAt: null,
        failed: false,
      });
    },
  );
});
