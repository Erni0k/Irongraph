import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { IconButton } from './IconButton';
import { Text } from './Text';
import { spacing } from './theme';

type PeriodHeaderProps = {
  /** The period shown, e.g. "January 2026". */
  label: string;
  previousLabel: string;
  nextLabel: string;
  hasPrevious: boolean;
  hasNext: boolean;
  onStep: (direction: 1 | -1) => void;
};

/** The name of a week or month between arrows to the one before and after. */
export function PeriodHeader({
  label,
  previousLabel,
  nextLabel,
  hasPrevious,
  hasNext,
  onStep,
}: PeriodHeaderProps) {
  return (
    <View style={styles.header}>
      <IconButton
        icon={ChevronLeft}
        accessibilityLabel={previousLabel}
        onPress={() => onStep(-1)}
        disabled={!hasPrevious}
      />
      <Text variant="headline" accessibilityLiveRegion="polite" style={styles.label}>
        {label}
      </Text>
      <IconButton
        icon={ChevronRight}
        accessibilityLabel={nextLabel}
        onPress={() => onStep(1)}
        disabled={!hasNext}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  label: {
    flex: 1,
    textAlign: 'center',
  },
});
