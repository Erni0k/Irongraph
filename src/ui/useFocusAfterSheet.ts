import { useEffect, useRef, type RefObject } from 'react';
import { AppState } from 'react-native';

import type { TextFieldInstance } from './TextField';

/**
 * Ref for an input that a sheet's action opens: once `enabled`, it is focused as soon as the
 * sheet has closed. `autoFocus` would come too early, while the sheet's window is still in
 * front, and Android only shows the keyboard for the window in front.
 */
export function useFocusAfterSheet(enabled: boolean): RefObject<TextFieldInstance | null> {
  const input = useRef<TextFieldInstance>(null);
  useEffect(() => {
    if (!enabled) {
      return;
    }
    const subscription = AppState.addEventListener('focus', () => {
      subscription.remove();
      input.current?.focus();
    });
    return () => subscription.remove();
  }, [enabled]);
  return input;
}
