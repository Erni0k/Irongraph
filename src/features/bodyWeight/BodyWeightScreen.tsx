import { Plus, Scale } from 'lucide-react-native';
import { useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { BodyWeightEntry } from '@/db/repositories/bodyWeight';
import { useSetting } from '@/features/settings/useSettings';
import { t } from '@/i18n';
import type { WeightUnit } from '@/lib/units';
import {
  BackButton,
  Button,
  EmptyState,
  IconButton,
  Screen,
  ScreenFrame,
  ScreenHeader,
  type ScreenHeaderProps,
} from '@/ui';
import { layout, spacing } from '@/ui/theme';

import { AddBodyWeightDialog, EditBodyWeightDialog } from './BodyWeightDialogs';
import { BodyWeightChartCard } from './components/BodyWeightChartCard';
import { BodyWeightRow } from './components/BodyWeightRow';
import { useBodyWeightEntries } from './useBodyWeight';

/** Body weight over time and every entry, newest first (SPEC §10). */
export function BodyWeightScreen() {
  const entries = useBodyWeightEntries();
  const [unit] = useSetting('weightUnit');
  const [adding, setAdding] = useState(false);
  const startAdding = () => setAdding(true);

  const header: ScreenHeaderProps = {
    title: t('bodyWeight.title'),
    leading: <BackButton />,
    actions: (
      <IconButton icon={Plus} accessibilityLabel={t('bodyWeight.add')} onPress={startAdding} />
    ),
  };

  return (
    <>
      {entries.length === 0 ? (
        <Screen {...header}>
          <EmptyState
            icon={Scale}
            title={t('bodyWeight.emptyTitle')}
            message={t('bodyWeight.emptyMessage')}
            action={<Button label={t('bodyWeight.add')} icon={Plus} onPress={startAdding} />}
          />
        </Screen>
      ) : (
        <EntryList header={header} entries={entries} unit={unit} />
      )}
      <AddBodyWeightDialog visible={adding} onClose={() => setAdding(false)} />
    </>
  );
}

type EntryListProps = {
  header: ScreenHeaderProps;
  entries: readonly BodyWeightEntry[];
  unit: WeightUnit;
};

function EntryList({ header, entries, unit }: EntryListProps) {
  const insets = useSafeAreaInsets();
  const [editing, setEditing] = useState<BodyWeightEntry | null>(null);
  return (
    <ScreenFrame>
      <FlatList
        data={entries}
        keyExtractor={(entry) => entry.id}
        renderItem={({ item }) => <BodyWeightRow entry={item} unit={unit} onPress={setEditing} />}
        ListHeaderComponent={
          <View style={styles.header}>
            <ScreenHeader {...header} />
            <BodyWeightChartCard entries={entries} unit={unit} />
          </View>
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing.xl }]}
      />
      <EditBodyWeightDialog entry={editing} onClose={() => setEditing(null)} />
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: layout.screenPadding,
  },
  header: {
    gap: spacing.lg,
    paddingBottom: spacing.sm,
  },
});
