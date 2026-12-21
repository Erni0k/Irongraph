import type { LucideIcon } from 'lucide-react-native';
import { StyleSheet } from 'react-native';

import { Card } from './Card';
import { Text } from './Text';
import { colors, layout, spacing } from './theme';

const ICON_SIZE = 28;

type PlaceholderCardProps = {
  icon: LucideIcon;
  title: string;
  message: string;
};

/** Card that holds the place of content arriving later, e.g. charts before any workout. */
export function PlaceholderCard({ icon: Icon, title, message }: PlaceholderCardProps) {
  return (
    <Card style={styles.card}>
      <Icon color={colors.textTertiary} size={ICON_SIZE} strokeWidth={layout.iconStrokeWidth} />
      <Text variant="headline">{title}</Text>
      <Text variant="caption" tone="secondary">
        {message}
      </Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm,
  },
});
