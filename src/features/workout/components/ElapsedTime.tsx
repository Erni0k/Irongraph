import { useEffect, useState } from 'react';

import { elapsedSecondsSince, formatElapsed } from '@/lib/duration';
import { Text } from '@/ui';

const TICK_MS = 1000;

/** Ticking clock since `startedAt` (UTC ms), on its own so only it re-renders every second. */
export function ElapsedTime({ startedAt }: { startedAt: number }) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), TICK_MS);
    return () => clearInterval(id);
  }, []);

  return <Text variant="timer">{formatElapsed(elapsedSecondsSince(startedAt, now))}</Text>;
}
