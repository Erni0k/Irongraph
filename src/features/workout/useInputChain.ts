import { useRef } from 'react';

import type { TextFieldInstance } from '@/ui';

/** Inputs that the keyboard's "next" key walks through in the order of `keys`. */
export function useInputChain(keys: readonly string[]) {
  const inputs = useRef(new Map<string, TextFieldInstance>());

  const focus = (key: string) => inputs.current.get(key)?.focus();

  return {
    focus,
    /** Ref callback for the input with the given key. */
    register: (key: string) => (input: TextFieldInstance | null) => {
      if (input === null) {
        inputs.current.delete(key);
      } else {
        inputs.current.set(key, input);
      }
    },
    /** Focuses the input after `key`; undefined for the last one. */
    nextAfter: (key: string) => {
      const next = keys[keys.indexOf(key) + 1];
      return next === undefined ? undefined : () => focus(next);
    },
  };
}
