import { AppState } from 'react-native';

/** Calls `listener` each time the app comes to the foreground; returns the unsubscribe. */
export function onAppActive(listener: () => void) {
  const subscription = AppState.addEventListener('change', (state) => {
    if (state === 'active') {
      listener();
    }
  });
  return () => subscription.remove();
}
