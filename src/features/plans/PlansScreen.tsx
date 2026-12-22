import { useRouter } from 'expo-router';
import { ClipboardList, FolderPlus, Plus } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { data } from '@/db/client';
import { createFolder } from '@/db/repositories/folders';
import { useStartWorkout } from '@/features/workout/useStartWorkout';
import { t } from '@/i18n';
import { ActionSheet, Button, EmptyState, IconButton, Screen } from '@/ui';
import { layout, spacing } from '@/ui/theme';

import { FolderNameDialog } from './components/FolderNameDialog';
import { PlanGrid } from './components/PlanGrid';
import { useFolders, usePlansIn } from './usePlans';

/** Folders and loose plans on one grid, with "+" for a new plan or folder (SPEC §5). */
export function PlansScreen() {
  const router = useRouter();
  const startWorkout = useStartWorkout();
  const folders = useFolders();
  const loosePlans = usePlansIn(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [namingFolder, setNamingFolder] = useState(false);

  const newPlan = () => router.push('/plan/new');

  return (
    <Screen
      title={t('plans.title')}
      actions={
        <>
          <Button
            label={t('workout.empty')}
            onPress={() => startWorkout({ name: t('workout.defaultName'), planId: null })}
            style={styles.start}
          />
          <IconButton
            icon={Plus}
            accessibilityLabel={t('plans.create')}
            onPress={() => setMenuOpen(true)}
          />
        </>
      }
    >
      {folders.length === 0 && loosePlans.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title={t('plans.emptyTitle')}
          message={t('plans.emptyMessage')}
          action={<Button label={t('plans.newPlan')} icon={Plus} onPress={newPlan} />}
        />
      ) : (
        <PlanGrid folders={folders} plans={loosePlans} />
      )}
      <ActionSheet
        visible={menuOpen}
        title={t('plans.create')}
        onClose={() => setMenuOpen(false)}
        actions={[
          { key: 'plan', label: t('plans.newPlan'), icon: Plus, onPress: newPlan },
          {
            key: 'folder',
            label: t('plans.newFolder'),
            icon: FolderPlus,
            onPress: () => setNamingFolder(true),
          },
        ]}
      />
      <FolderNameDialog
        visible={namingFolder}
        title={t('plans.newFolder')}
        initialName=""
        onSubmit={(name) => {
          createFolder(data, name);
          setNamingFolder(false);
        }}
        onClose={() => setNamingFolder(false)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  // As tall as the round button next to it, and narrow enough to leave room for the title.
  start: {
    minHeight: layout.iconButtonSize,
    paddingHorizontal: spacing.lg,
  },
});
