import { ChevronRight } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { t } from '@/i18n';
import { Card, Text } from '@/ui';
import { colors, layout, opacities, spacing } from '@/ui/theme';

import type { ExerciseReview } from '../useImportReview';

const CHEVRON_SIZE = 18;

type ImportNameListProps = {
  title: string;
  hint: string;
  names: readonly ExerciseReview[];
  onPress: (review: ExerciseReview) => void;
};

/** Names from the file with what they become. Nothing when there are none. */
export function ImportNameList({ title, hint, names, onPress }: ImportNameListProps) {
  if (names.length === 0) {
    return null;
  }
  return (
    <Card>
      <Text variant="headline">{title}</Text>
      <Text variant="caption" tone="tertiary">
        {hint}
      </Text>
      {names.map((review) => (
        <ImportNameRow key={review.name} review={review} onPress={() => onPress(review)} />
      ))}
    </Card>
  );
}

function matchText({ match }: ExerciseReview): string {
  switch (match.certainty) {
    case 'sure':
      return match.exercise.name;
    case 'unsure':
      return t('import.suggestion', { name: match.exercise.name });
    case 'none':
      return t('import.noMatch');
  }
}

type ImportNameRowProps = { review: ExerciseReview; onPress: () => void };

function ImportNameRow({ review, onPress }: ImportNameRowProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={styles.text}>
        <Text variant="body">{review.name}</Text>
        <Text variant="caption" tone="secondary">
          {matchText(review)}
        </Text>
      </View>
      <ChevronRight
        color={colors.textTertiary}
        size={CHEVRON_SIZE}
        strokeWidth={layout.iconStrokeWidth}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: layout.listRowHeight,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
  },
  pressed: {
    opacity: opacities.pressed,
  },
  text: {
    flex: 1,
    gap: spacing.xxs,
  },
});
