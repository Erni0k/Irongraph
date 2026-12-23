import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { onAppActive } from './onAppActive';

/**
 * What `read` makes of the current time (UTC ms). It is read again whenever the screen is shown,
 * as tabs stay mounted for days, and every `everyMs` while it is. Only a new result renders.
 * `read` must be the same function on every render.
 */
export function useClock(read: (now: number) => number, everyMs?: number): number {
  const [value, setValue] = useState(() => read(Date.now()));
  useFocusEffect(
    useCallback(() => {
      const refresh = () => setValue(read(Date.now()));
      refresh();
      const unsubscribe = onAppActive(refresh);
      const timer = everyMs === undefined ? null : setInterval(refresh, everyMs);
      return () => {
        unsubscribe();
        if (timer !== null) {
          clearInterval(timer);
        }
      };
    }, [read, everyMs]),
  );
  return value;
}
