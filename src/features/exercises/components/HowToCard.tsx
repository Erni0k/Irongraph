import { ChevronDown, ChevronUp } from 'lucide-react-native';
import { useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';

import type { Exercise } from '@/db/repositories/exercises';
import { useAnimation } from '@/features/exerciseMedia/animations';
import { t } from '@/i18n';
import { Card, Text } from '@/ui';
import { colors, layout, opacities, radii, spacing } from '@/ui/theme';

type HowToCardProps = { exercise: Exercise };

/** The animation of an exercise, and its instructions to unfold; nothing if it has neither. */
export function HowToCard({ exercise }: HowToCardProps) {
  const animation = useAnimation(exercise.libraryId);
  const hasInstructions = exercise.instructions.length > 0;
  if (animation === null && !hasInstructions) {
    return null;
  }
  return (
    <Card style={styles.card}>
      {animation === null ? null : (
        <View style={styles.animation}>
          <Image
            source={{ uri: animation }}
            resizeMode="contain"
            accessibilityLabel={t('exercise.animation', { name: exercise.name })}
            style={styles.image}
          />
          <Text variant="caption" tone="tertiary">
            {t('animations.credit')}
          </Text>
        </View>
      )}
      {hasInstructions ? <Instructions steps={exercise.instructions} /> : null}
    </Card>
  );
}

function Instructions({ steps }: { steps: readonly string[] }) {
  const [open, setOpen] = useState(false);
  const Chevron = open ? ChevronUp : ChevronDown;
  return (
    <>
      <Pressable
        onPress={() => setOpen(!open)}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        style={({ pressed }) => [styles.toggle, pressed && styles.pressed]}
      >
        <Text variant="headline">{t('exercise.instructions')}</Text>
        <Chevron
          color={colors.textSecondary}
          size={layout.iconSize}
          strokeWidth={layout.iconStrokeWidth}
        />
      </Pressable>
      {open
        ? steps.map((step, index) => (
            <View key={index} style={styles.step}>
              <Text variant="callout" tone="tertiary" style={styles.stepNumber}>
                {index + 1}
              </Text>
              <Text variant="body" tone="secondary" style={styles.stepText}>
                {step}
              </Text>
            </View>
          ))
        : null}
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
  // The animations are drawn on white.
  animation: {
    alignItems: 'center',
    marginTop: spacing.xs,
    paddingBottom: spacing.sm,
    borderRadius: radii.md,
    backgroundColor: colors.solid,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: layout.exerciseAnimationHeight,
  },
  toggle: {
    minHeight: layout.touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pressed: {
    opacity: opacities.pressed,
  },
  step: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  stepNumber: {
    minWidth: spacing.lg,
  },
  stepText: {
    flex: 1,
  },
});
