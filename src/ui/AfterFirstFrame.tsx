import { useEffect, useState, type ReactNode } from 'react';

type AfterFirstFrameProps = {
  /** Shown on the first frame, e.g. a `LoadingState`. */
  fallback: ReactNode;
  children: ReactNode;
};

/**
 * Mounts `children` one frame late, so a screen shows its frame (and a transition runs)
 * before a heavy part such as a long list renders.
 */
export function AfterFirstFrame({ fallback, children }: AfterFirstFrameProps) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(frame);
  }, []);
  return ready ? children : fallback;
}
