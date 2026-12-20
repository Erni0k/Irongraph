import { useEffect, useState } from 'react';

import { elapsedSecondsSince } from '@/lib/duration';

const TICK_MS = 1000;

/** Seconds since `startedAt` (UTC ms), re-rendering only the caller once per second. */
export function useElapsedSeconds(startedAt: number): number {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), TICK_MS);
    return () => clearInterval(id);
  }, []);

  return elapsedSecondsSince(startedAt, now);
}
