import { Plus } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { t } from '@/i18n';
import { colors, layout } from '@/ui/theme';

import { TileSurface } from './TileSurface';

const ICON_SIZE = 48;

/** The "+" behind the other tiles. */
export function AddTile({ onPress }: { onPress: () => void }) {
  return (
    <TileSurface onPress={onPress} accessibilityLabel={t('dashboard.addTile')}>
      <View style={styles.content}>
        <Plus color={colors.textTertiary} size={ICON_SIZE} strokeWidth={layout.iconStrokeWidth} />
      </View>
    </TileSurface>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
