import type { ReactNode } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { Card, Text } from '@/ui';
import { opacities } from '@/ui/theme';

type TileCardProps = {
  title?: string;
  onPress: () => void;
  /** For tiles whose content cannot be read aloud. */
  accessibilityLabel?: string;
  children: ReactNode;
};

/** The surface of a dashboard tile: its title on top, its content at the bottom. */
export function TileCard({ title, onPress, accessibilityLabel, children }: TileCardProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [styles.fill, pressed && styles.pressed]}
    >
      <Card style={styles.card}>
        {title !== undefined ? (
          <Text variant="caption" tone="secondary" numberOfLines={2}>
            {title}
          </Text>
        ) : null}
        {children}
      </Card>
    </Pressable>
  );
}

/** What a tile says while it has nothing to show. */
export function TileHint({ children }: { children: string }) {
  return (
    <Text variant="caption" tone="tertiary" numberOfLines={4}>
      {children}
    </Text>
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
