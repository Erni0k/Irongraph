import { Plus } from 'lucide-react-native';
import { Pressable, StyleSheet } from 'react-native';

import { t } from '@/i18n';
import { colors, layout, radii } from '@/ui/theme';

const ICON_SIZE = 32;
/** Android draws no dashes on a hairline. */
const DASHED_BORDER = 1;

/** The "+" behind the other tiles while editing. */
export function AddTile({ onPress }: { onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={t('dashboard.addTile')}
      style={({ pressed }) => [styles.tile, pressed && styles.pressed]}
    >
      <Plus color={colors.textSecondary} size={ICON_SIZE} strokeWidth={layout.iconStrokeWidth} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.xl,
    borderWidth: DASHED_BORDER,
    borderStyle: 'dashed',
    borderColor: colors.borderStrong,
  },
  pressed: {
    backgroundColor: colors.surfacePressed,
  },
});
