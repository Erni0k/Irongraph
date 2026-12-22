import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { dayOf, type Day } from '@/lib/calendar';

import { onAppActive } from './onAppActive';

/** The current day. Tabs stay mounted for days, so it is read again whenever one is shown. */
export function useToday(): Day {
  const [today, setToday] = useState(() => dayOf(Date.now()));
  useFocusEffect(
    useCallback(() => {
      const refresh = () => setToday(dayOf(Date.now()));
      refresh();
      return onAppActive(refresh);
    }, []),
  );
  return today;
}
