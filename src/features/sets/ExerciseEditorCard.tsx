import { Ellipsis, Plus, Trash2 } from 'lucide-react-native';
import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import type { Exercise } from '@/db/repositories/exercises';
import { t } from '@/i18n';
import { ActionSheet, Button, Card, IconButton, Text, type SheetAction } from '@/ui';
import { spacing } from '@/ui/theme';

import { SupersetBadge } from './SupersetBadge';

type ExerciseEditorCardProps = {
  exercise: Exercise;
  supersetGroup: number | null;
  /** Menu entries above Remove. */
  actions: readonly SheetAction[];
  onRemove: () => void;
  onAddSet: () => void;
  /** The sets, and anything else that is edited per exercise. */
  children: ReactNode;
};

/** The frame of an exercise in the plan and workout editors: name, menu and "Add set". */
export function ExerciseEditorCard({
  exercise,
  supersetGroup,
  actions,
  onRemove,
  onAddSet,
  children,
}: ExerciseEditorCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <Card style={styles.card}>
      <SupersetBadge group={supersetGroup} />
      <View style={styles.header}>
        <Text variant="headline" style={styles.name}>
          {exercise.name}
        </Text>
        <IconButton
          icon={Ellipsis}
          accessibilityLabel={t('exerciseList.actions', { name: exercise.name })}
          onPress={() => setMenuOpen(true)}
        />
      </View>
      {children}
      <Button label={t('set.add')} icon={Plus} variant="plain" onPress={onAddSet} />
      <ActionSheet
        visible={menuOpen}
        title={exercise.name}
        actions={[
          ...actions,
          { key: 'remove', label: t('exerciseList.remove'), icon: Trash2, onPress: onRemove },
        ]}
        onClose={() => setMenuOpen(false)}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  name: {
    flex: 1,
  },
});
