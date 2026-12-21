import { TriangleAlert } from 'lucide-react-native';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { t } from '@/i18n';
import { Text } from '@/ui';
import { colors, layout, radii, spacing } from '@/ui/theme';

const ICON_SIZE = 40;

/** Shown instead of the app when the database cannot be migrated or seeded. */
export function DatabaseErrorScreen({ error }: { error: Error }) {
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + spacing.xxxl, paddingBottom: insets.bottom + spacing.xl },
      ]}
    >
      <TriangleAlert
        color={colors.textSecondary}
        size={ICON_SIZE}
        strokeWidth={layout.iconStrokeWidth}
      />
      <Text variant="title" accessibilityRole="header" style={styles.centered}>
        {t('startup.errorTitle')}
      </Text>
      <Text variant="body" tone="secondary" style={styles.centered}>
        {t('startup.errorMessage')}
      </Text>
      <View style={styles.details}>
        <Text variant="label" tone="tertiary">
          {t('startup.errorDetails')}
        </Text>
        <Text variant="caption" tone="secondary" selectable>
          {error.message}
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: layout.screenPadding,
  },
  centered: {
    textAlign: 'center',
  },
  details: {
    alignSelf: 'stretch',
    gap: spacing.xs,
    marginTop: spacing.lg,
    padding: spacing.md,
    borderRadius: radii.md,
    borderWidth: layout.hairline,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
});
