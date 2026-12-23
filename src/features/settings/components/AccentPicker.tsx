import { Pressable, StyleSheet, View } from 'react-native';

import { RecordFrame } from '@/features/records/components/RecordFrame';
import { t } from '@/i18n';
import { ACCENT_NAMES, type AccentName } from '@/lib/settings';
import { GlowDot, Text } from '@/ui';
import { accents, colors, layout, radii, spacing } from '@/ui/theme';

const SWATCH_SIZE = 28;

type AccentPickerProps = {
  selected: AccentName;
  onSelect: (accent: AccentName) => void;
};

/** The accent colors as swatches, below a preview of what they color. */
export function AccentPicker({ selected, onSelect }: AccentPickerProps) {
  return (
    <View style={styles.picker}>
      <AccentPreview />
      <View style={styles.swatches} accessibilityRole="radiogroup">
        {ACCENT_NAMES.map((name) => (
          <Pressable
            key={name}
            onPress={() => onSelect(name)}
            accessibilityRole="radio"
            accessibilityState={{ selected: name === selected }}
            accessibilityLabel={t(`accent.${name}`)}
            style={[styles.ring, name === selected && styles.ringSelected]}
          >
            <View style={[styles.swatch, { backgroundColor: accents[name] }]} />
          </Pressable>
        ))}
      </View>
      <Text variant="caption" tone="secondary" style={styles.name}>
        {t(`accent.${selected}`)}
      </Text>
    </View>
  );
}

/** A new record and an active set, the two places that use the accent (SPEC §11). */
function AccentPreview() {
  return (
    <RecordFrame>
      <Text variant="headline" tone="accent" style={styles.previewText}>
        {t('records.new')}
      </Text>
      <GlowDot tone="accent" glow />
    </RecordFrame>
  );
}

const styles = StyleSheet.create({
  picker: {
    gap: spacing.lg,
  },
  previewText: {
    flex: 1,
  },
  swatches: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  ring: {
    width: layout.iconButtonSize,
    height: layout.iconButtonSize,
    borderRadius: radii.pill,
    borderWidth: layout.iconStrokeWidth,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringSelected: {
    borderColor: colors.solid,
  },
  swatch: {
    width: SWATCH_SIZE,
    height: SWATCH_SIZE,
    borderRadius: radii.pill,
  },
  name: {
    textAlign: 'center',
  },
});
