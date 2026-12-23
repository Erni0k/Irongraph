import { FileX } from 'lucide-react-native';

import { pickFileText } from '@/features/files/pickFileText';
import { t } from '@/i18n';
import { parseHevyExport, type HevyFile, type ParsedHevyExport } from '@/lib/hevyExport';
import { showDialog } from '@/ui';

/** Apps disagree about the type of a CSV file. */
const CSV_TYPES = [
  'text/*',
  'application/csv',
  'application/vnd.ms-excel',
  'application/octet-stream',
];

/** Lets the user choose an export; null when they did not, or it is of no use and they know. */
export async function pickHevyFile(): Promise<HevyFile | null> {
  const parsed = await readHevyFile();
  if (parsed === null) {
    return null;
  }
  if (parsed.ok) {
    return parsed.file;
  }
  showDialog({
    icon: FileX,
    title: t(`import.${parsed.problem}Title`),
    message: t(`import.${parsed.problem}Message`),
  });
  return null;
}

async function readHevyFile(): Promise<ParsedHevyExport | null> {
  try {
    const text = await pickFileText({ mimeTypes: CSV_TYPES });
    return text === null ? null : parseHevyExport(text);
  } catch (error) {
    console.warn('Reading the export failed', error);
    return { ok: false, problem: 'unreadable' };
  }
}
