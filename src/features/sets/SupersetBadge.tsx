import { Link2 } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { t } from '@/i18n';
import { Text } from '@/ui';
import { colors, layout, spacing } from '@/ui/theme';

const ICON_SIZE = 14;

/** "Superset 1" above an exercise in a superset; nothing for other exercises. */
export function SupersetBadge({ group }: { group: number | null }) {
  if (group === null) {
    return null;
  }
  return (
    <View style={styles.badge}>
      <Link2 color={colors.textSecondary} size={ICON_SIZE} strokeWidth={layout.iconStrokeWidth} />
      <Text variant="label" tone="secondary">
        {t('superset.label', { number: group })}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
});
