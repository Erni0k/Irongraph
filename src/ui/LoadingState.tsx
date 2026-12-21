import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { t } from '@/i18n';

import { colors, spacing } from './theme';

/** Quiet spinner that fills the remaining space while content gets ready. */
export function LoadingState() {
  return (
    <View
      style={styles.root}
      accessibilityLabel={t('common.loading')}
      accessibilityRole="progressbar"
    >
      <ActivityIndicator color={colors.textTertiary} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxxl,
  },
});
