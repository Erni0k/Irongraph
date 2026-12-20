import type { WithSpringConfig } from 'react-native-reanimated';

export const springs = {
  /** Quick, slightly bouncy movement for indicators and small controls. */
  snappy: { damping: 18, stiffness: 240, mass: 0.8 },
} as const satisfies Record<string, WithSpringConfig>;
