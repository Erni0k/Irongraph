import { File } from 'expo-file-system';

type PickOptions = {
  mimeTypes: string[];
  /** Where the system picker opens. */
  initialUri?: string;
};

/** Lets the user choose a file and reads it; null when they changed their mind. */
export async function pickFileText(options: PickOptions): Promise<string | null> {
  const { result } = await File.pickFileAsync(options);
  return result === null ? null : result.text();
}
