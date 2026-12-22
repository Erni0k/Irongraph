import { BellOff } from 'lucide-react-native';
import { Linking, Pressable, StyleSheet } from 'react-native';

import { t } from '@/i18n';
import { Text } from '@/ui';
import { colors, layout, spacing } from '@/ui/theme';

import { useNotificationsEnabled } from '../notifications';

/** A quiet line while notifications are off; a tap opens the app's system settings. */
export function NotificationsOffNotice() {
  if (useNotificationsEnabled()) {
    return null;
  }
  return (
    <Pressable
      onPress={() => void Linking.openSettings()}
      accessibilityRole="button"
      style={styles.notice}
    >
      <BellOff
        color={colors.textTertiary}
        size={layout.iconSize}
        strokeWidth={layout.iconStrokeWidth}
      />
      <Text variant="caption" tone="tertiary" style={styles.message}>
        {t('notifications.off')}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: layout.controlHeight,
  },
  message: {
    flex: 1,
  },
});
