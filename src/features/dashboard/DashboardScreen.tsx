import { useFocusEffect, useRouter } from 'expo-router';
import { LayoutGrid, SlidersHorizontal } from 'lucide-react-native';
import { useCallback, useState } from 'react';
import { BackHandler } from 'react-native';

import { t } from '@/i18n';
import { Button, EmptyState, IconButton, Screen } from '@/ui';

import { DashboardGrid } from './components/DashboardGrid';
import { useDashboardTiles } from './useDashboardTiles';

/** Tiles with the user's progress; holding one starts to rearrange them (SPEC §10). */
export function DashboardScreen() {
  const router = useRouter();
  const tiles = useDashboardTiles();
  const [editing, setEditing] = useEditing();
  const edit = () => setEditing(true);

  return (
    <Screen
      title={t('dashboard.title')}
      actions={
        editing ? (
          <Button label={t('common.done')} onPress={() => setEditing(false)} />
        ) : (
          <IconButton
            icon={SlidersHorizontal}
            accessibilityLabel={t('dashboard.openSettings')}
            onPress={() => router.push('/settings')}
          />
        )
      }
    >
      {tiles.length === 0 && !editing ? (
        <EmptyState
          icon={LayoutGrid}
          title={t('dashboard.emptyTitle')}
          message={t('dashboard.emptyMessage')}
          action={<Button label={t('dashboard.edit')} onPress={edit} />}
        />
      ) : (
        <DashboardGrid tiles={tiles} editing={editing} onEdit={edit} />
      )}
    </Screen>
  );
}

/** Edit mode, which Android back and leaving the screen end. */
function useEditing() {
  const state = useState(false);
  const [editing, setEditing] = state;
  useFocusEffect(
    useCallback(() => {
      if (!editing) {
        return;
      }
      const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
        setEditing(false);
        return true;
      });
      return () => {
        subscription.remove();
        setEditing(false);
      };
    }, [editing, setEditing]),
  );
  return state;
}
