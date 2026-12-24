import type { ReactNode } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { Card } from '@/ui';
import { opacities } from '@/ui/theme';

type TileSurfaceProps = {
  onPress: () => void;
  /** For tiles whose content cannot be read aloud. */
  accessibilityLabel?: string;
  children: ReactNode;
};

/** The surface of a dashboard tile, which can be tapped. */
export function TileSurface({ onPress, accessibilityLabel, children }: TileSurfaceProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [styles.fill, pressed && styles.pressed]}
    >
      <Card style={styles.card}>{children}</Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
  pressed: {
    opacity: opacities.pressed,
  },
  card: {
    flex: 1,
    justifyContent: 'space-between',
  },
});
