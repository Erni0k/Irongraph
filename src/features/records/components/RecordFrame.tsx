import { Trophy } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, haloShadow, layout, radii, spacing, useColor } from '@/ui/theme';

/** The surface of a new record: a trophy next to `children`, glowing in the accent color. */
export function RecordFrame({ children }: { children: ReactNode }) {
  const accent = useColor('accent');
  return (
    <View style={[styles.frame, { borderColor: accent, boxShadow: [haloShadow(accent)] }]}>
      <Trophy color={accent} size={layout.iconSize} strokeWidth={layout.iconStrokeWidth} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.lg,
    borderWidth: layout.hairline,
    backgroundColor: colors.surfaceRaised,
  },
});
