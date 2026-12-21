import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ellipsis, FolderOpen, Pencil, Plus, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { Alert } from 'react-native';

import { data } from '@/db/client';
import { deleteFolder, renameFolder } from '@/db/repositories/folders';
import { t, tCount } from '@/i18n';
import {
  ActionSheet,
  BackButton,
  Button,
  EmptyState,
  IconButton,
  NotFoundScreen,
  Screen,
} from '@/ui';

import { FolderNameDialog } from './components/FolderNameDialog';
import { PlanGrid } from './components/PlanGrid';
import { useFolder, usePlansIn } from './usePlans';

/** One folder's plans, with rename and delete. */
export function FolderScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const folder = useFolder(id);
  const plans = usePlansIn(id);
  const [menuOpen, setMenuOpen] = useState(false);
  const [renaming, setRenaming] = useState(false);

  if (folder === null) {
    return (
      <NotFoundScreen title={t('folder.notFoundTitle')} message={t('common.notFoundMessage')} />
    );
  }

  const newPlan = () => router.push({ pathname: '/plan/new', params: { folderId: folder.id } });

  // Deleting never loses plans: they become loose plans (SPEC §5).
  const confirmDelete = () =>
    Alert.alert(
      t('folder.deleteTitle'),
      plans.length === 0
        ? t('folder.deleteMessageEmpty')
        : tCount('folder.deleteMessage', plans.length),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('folder.delete'),
          style: 'destructive',
          onPress: () => {
            deleteFolder(data, folder.id);
            router.back();
          },
        },
      ],
    );

  return (
    <Screen
      title={folder.name}
      titleLines={2}
      leading={<BackButton />}
      actions={
        <>
          <IconButton icon={Plus} accessibilityLabel={t('plans.newPlan')} onPress={newPlan} />
          <IconButton
            icon={Ellipsis}
            accessibilityLabel={t('common.more')}
            onPress={() => setMenuOpen(true)}
          />
        </>
      }
    >
      {plans.length === 0 ? (
        <EmptyState
          icon={FolderOpen}
          title={t('folder.emptyTitle')}
          message={t('folder.emptyMessage')}
          action={<Button label={t('plans.newPlan')} icon={Plus} onPress={newPlan} />}
        />
      ) : (
        <PlanGrid plans={plans} />
      )}
      <ActionSheet
        visible={menuOpen}
        title={folder.name}
        onClose={() => setMenuOpen(false)}
        actions={[
          {
            key: 'rename',
            label: t('folder.rename'),
            icon: Pencil,
            onPress: () => setRenaming(true),
          },
          { key: 'delete', label: t('folder.delete'), icon: Trash2, onPress: confirmDelete },
        ]}
      />
      <FolderNameDialog
        visible={renaming}
        title={t('folder.rename')}
        initialName={folder.name}
        onSubmit={(name) => {
          renameFolder(data, folder.id, name);
          setRenaming(false);
        }}
        onClose={() => setRenaming(false)}
      />
    </Screen>
  );
}
