import { Minus, Plus } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { IconButton } from './IconButton';
import { Text } from './Text';
import { spacing, type TextVariant } from './theme';

type StepperProps = {
  value: string;
  /** Small line under the value, e.g. "Default (1:30)". */
  caption?: string;
  valueVariant?: TextVariant;
  decreaseLabel: string;
  increaseLabel: string;
  onStep: (direction: 1 | -1) => void;
};

/** A value between round minus and plus buttons. */
export function Stepper({
  value,
  caption,
  valueVariant = 'title',
  decreaseLabel,
  increaseLabel,
  onStep,
}: StepperProps) {
  return (
    <View style={styles.stepper}>
      <IconButton icon={Minus} accessibilityLabel={decreaseLabel} onPress={() => onStep(-1)} />
      <View style={styles.value} accessibilityLiveRegion="polite">
        <Text variant={valueVariant}>{value}</Text>
        {caption !== undefined ? (
          <Text variant="caption" tone="secondary">
            {caption}
          </Text>
        ) : null}
      </View>
      <IconButton icon={Plus} accessibilityLabel={increaseLabel} onPress={() => onStep(1)} />
    </View>
  );
}

const styles = StyleSheet.create({
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  value: {
    flex: 1,
    alignItems: 'center',
  },
});
