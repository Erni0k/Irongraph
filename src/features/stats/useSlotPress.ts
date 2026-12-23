import { useState } from 'react';
import { usePanGesture } from 'react-native-gesture-handler';

/** Long enough for a scroll that starts on the chart to stay a scroll. */
const HOLD_MS = 150;

/**
 * Touch and hold, then drag, over `count` equal slots next to each other, `width` wide in all.
 * Returns the slot under the finger, null without one, and the gesture to detect.
 */
export function useSlotPress(count: number, width: number) {
  const [pressed, setPressed] = useState<number | null>(null);
  const follow = ({ x }: { x: number }) =>
    setPressed(Math.min(Math.max(Math.floor((x / width) * count), 0), count - 1));
  const gesture = usePanGesture({
    // The slot is React state, so there is nothing to do on the UI thread.
    runOnJS: true,
    activateAfterLongPress: HOLD_MS,
    onActivate: follow,
    onUpdate: follow,
    onFinalize: () => setPressed(null),
  });
  // A press can outlive the slots it was made on.
  const slot = pressed !== null && pressed < count ? pressed : null;
  return { slot, gesture };
}
