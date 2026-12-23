import { Search, X } from 'lucide-react-native';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { t } from '@/i18n';

import { colors, layout, radii, spacing, textVariants } from './theme';

const ICON_SIZE = 18;

type SearchFieldProps = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
};

/** Rounded search input with a clear button once something is typed. */
export function SearchField({ value, onChangeText, placeholder }: SearchFieldProps) {
  return (
    <View style={styles.root}>
      <Search color={colors.textTertiary} size={ICON_SIZE} strokeWidth={layout.iconStrokeWidth} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textTertiary}
        selectionColor={colors.textSecondary}
        cursorColor={colors.textPrimary}
        autoCorrect={false}
        autoCapitalize="none"
        returnKeyType="search"
        accessibilityLabel={placeholder}
        style={styles.input}
      />
      {value !== '' ? (
        <Pressable
          onPress={() => onChangeText('')}
          accessibilityRole="button"
          accessibilityLabel={t('common.clearSearch')}
          hitSlop={spacing.lg}
        >
          <X color={colors.textSecondary} size={ICON_SIZE} strokeWidth={layout.iconStrokeWidth} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    height: layout.controlHeight,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.pill,
    borderWidth: layout.hairline,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  input: {
    ...textVariants.body,
    flex: 1,
    height: '100%',
    padding: 0,
    color: colors.textPrimary,
  },
});
