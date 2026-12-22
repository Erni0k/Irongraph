import { clearInitialURL, getLinkingURL } from 'expo-linking';

/**
 * Finds the link that started the app when Android had killed its process: it then restores the
 * activity with its old intent and delivers the link as a new one, before JavaScript listens for
 * it. Expo Linking keeps the latest link; clearing it stops a later start from following it again.
 */
export function redirectSystemPath({ path, initial }: { path: string; initial: boolean }) {
  const latest = getLinkingURL();
  clearInitialURL();
  return initial ? (latest ?? path) : path;
}
