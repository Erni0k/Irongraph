import { useFocusEffect, useRouter } from 'expo-router';
import { LayoutGrid, Plus, SlidersHorizontal } from 'lucide-react-native';
import { useCallback, useState } from 'react';
import { BackHandler } from 'react-native';

import { t } from '@/i18n';
import { Button, EmptyState, IconButton, Screen } from '@/ui';

import { DashboardGrid } from './components/DashboardGrid';
import { DashboardSheets, type TileStep } from './components/DashboardSheets';
import { useDashboardTiles } from './useDashboardTiles';

/** Tiles with the user's progress; holding one starts to rearrange them (SPEC §10). */
export function DashboardScreen() {
  const router = useRouter();
  const tiles = useDashboardTiles();
  const [editing, setEditing] = useEditing(tiles.length > 0);
  const [step, setStep] = useState<TileStep | null>(null);
  const edit = () => setEditing(true);
  const add = () => setStep({ kind: 'add' });

  return (
    <Screen
      title={t('dashboard.title')}
      actions={
        editing ? (
          <Button label={t('common.done')} onPress={() => setEditing(false)} />
        ) : (
          <>
            <IconButton
              icon={SlidersHorizontal}
              accessibilityLabel={t('dashboard.openSettings')}
              onPress={() => router.push('/settings')}
            />
            <IconButton icon={Plus} accessibilityLabel={t('dashboard.addTile')} onPress={add} />
          </>
        )
      }
    >
      {tiles.length === 0 ? (
        <EmptyState
          icon={LayoutGrid}
          title={t('dashboard.emptyTitle')}
          message={t('dashboard.emptyMessage')}
          action={<Button label={t('dashboard.addTile')} icon={Plus} onPress={add} />}
        />
      ) : (
        <DashboardGrid
          tiles={tiles}
          editing={editing}
          onEdit={edit}
          onAdd={add}
          onOptions={(tileId) => setStep({ kind: 'options', tileId })}
        />
      )}
      <DashboardSheets tiles={tiles} step={step} onStep={setStep} onEdit={edit} />
    </Screen>
  );
}

/** Edit mode, which Android back, leaving the screen and removing the last tile end. */
function useEditing(hasTiles: boolean) {
  const state = useState(false);
  const [editing, setEditing] = state;
  if (editing && !hasTiles) {
    setEditing(false);
  }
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
