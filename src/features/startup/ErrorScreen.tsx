import { TriangleAlert } from 'lucide-react-native';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { t } from '@/i18n';
import { Button, Text } from '@/ui';
import { colors, DEFAULT_ACCENT, layout, radii, spacing, ThemeProvider } from '@/ui/theme';

const ICON_SIZE = 40;

type ErrorScreenProps = {
  title: string;
  message: string;
  error: Error;
  /** Left out when only a new start of the app can help. */
  onRetry?: () => void;
};

/**
 * Shown instead of the app when it cannot go on. The settings may be out of reach then, so it
 * brings its own theme with the default accent.
 */
export function ErrorScreen({ title, message, error, onRetry }: ErrorScreenProps) {
  const insets = useSafeAreaInsets();

  return (
    <ThemeProvider accent={DEFAULT_ACCENT}>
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
          {title}
        </Text>
        <Text variant="body" tone="secondary" style={styles.centered}>
          {message}
        </Text>
        <View style={styles.details}>
          <Text variant="label" tone="tertiary">
            {t('error.details')}
          </Text>
          <Text variant="caption" tone="secondary" selectable>
            {error.message}
          </Text>
        </View>
        {onRetry ? <Button label={t('error.retry')} variant="solid" onPress={onRetry} /> : null}
      </ScrollView>
    </ThemeProvider>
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
