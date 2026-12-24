import { useLocalSearchParams, useRouter } from 'expo-router';
import { Copy, Dumbbell, Ellipsis, FolderInput, Pencil, Play, Trash2 } from 'lucide-react-native';
import { useState } from 'react';

import { data } from '@/db/client';
import { deletePlan, duplicatePlan, movePlan, type PlanDetail } from '@/db/repositories/plans';
import { useSetting } from '@/features/settings/useSettings';
import { useStartWorkout } from '@/features/workout/useStartWorkout';
import { t } from '@/i18n';
import { joinDetails } from '@/i18n/labels';
import {
  ActionSheet,
  BackButton,
  Button,
  Card,
  IconButton,
  NotFoundScreen,
  PlaceholderCard,
  Screen,
  showDialog,
  SingleSelectSheet,
  Text,
  type SelectOption,
} from '@/ui';

import { PlanExerciseCard } from './components/PlanExerciseCard';
import { exerciseCountText, lastDoneText } from './format';
import { useFolders, usePlanDetail } from './usePlans';

/** A plan's exercises and sets, with edit, duplicate, move and delete. */
export function PlanPreviewScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const plan = usePlanDetail(id);
  if (plan === null) {
    return <NotFoundScreen title={t('plan.notFoundTitle')} message={t('common.notFoundMessage')} />;
  }
  return <PlanPreview plan={plan} />;
}

function PlanPreview({ plan }: { plan: PlanDetail }) {
  const router = useRouter();
  const startWorkout = useStartWorkout();
  const [unit] = useSetting('weightUnit');
  const folders = useFolders();
  const [menuOpen, setMenuOpen] = useState(false);
  const [moving, setMoving] = useState(false);
  const [now] = useState(() => Date.now());

  const edit = () => router.push({ pathname: '/plan/edit/[id]', params: { id: plan.id } });

  const duplicate = () => {
    const copy = duplicatePlan(data, plan.id, t('plan.copyName', { name: plan.name }));
    if (copy !== null) {
      router.replace({ pathname: '/plan/[id]', params: { id: copy.id } });
    }
  };

  // Workouts keep their history: the plan link is cleared, the logged sets stay (SPEC §5).
  const confirmDelete = () =>
    showDialog({
      icon: Trash2,
      title: t('plan.deleteTitle'),
      message: t('plan.deleteMessage'),
      destructive: true,
      actions: [
        {
          label: t('plan.delete'),
          onPress: () => {
            deletePlan(data, plan.id);
            router.back();
          },
        },
      ],
    });

  const folderOptions: SelectOption<string | null>[] = [
    { value: null, label: t('plan.noFolder') },
    ...folders.map((folder) => ({ value: folder.id, label: folder.name })),
  ];

  return (
    <Screen
      title={plan.name}
      titleLines={3}
      leading={<BackButton />}
      actions={
        <>
          <IconButton icon={Pencil} accessibilityLabel={t('plan.edit')} onPress={edit} />
          <IconButton
            icon={Ellipsis}
            accessibilityLabel={t('common.more')}
            onPress={() => setMenuOpen(true)}
          />
        </>
      }
    >
      <Text variant="caption" tone="secondary">
        {joinDetails([
          exerciseCountText(plan.exercises.length),
          lastDoneText(plan.lastPerformedAt, now),
        ])}
      </Text>
      {plan.note !== null ? (
        <Card>
          <Text variant="body" tone="secondary">
            {plan.note}
          </Text>
        </Card>
      ) : null}
      <Button
        label={t('plan.start')}
        icon={Play}
        variant="solid"
        disabled={plan.exercises.length === 0}
        onPress={() => startWorkout({ name: plan.name, planId: plan.id })}
      />
      {plan.exercises.length === 0 ? (
        <PlaceholderCard
          icon={Dumbbell}
          title={t('plan.emptyTitle')}
          message={t('plan.emptyMessage')}
        />
      ) : (
        plan.exercises.map((entry) => <PlanExerciseCard key={entry.id} entry={entry} unit={unit} />)
      )}
      <ActionSheet
        visible={menuOpen}
        title={plan.name}
        onClose={() => setMenuOpen(false)}
        actions={[
          { key: 'duplicate', label: t('plan.duplicate'), icon: Copy, onPress: duplicate },
          {
            key: 'move',
            label: t('plan.move'),
            icon: FolderInput,
            onPress: () => setMoving(true),
          },
          { key: 'delete', label: t('plan.delete'), icon: Trash2, onPress: confirmDelete },
        ]}
      />
      <SingleSelectSheet
        visible={moving}
        title={t('plan.move')}
        options={folderOptions}
        selected={plan.folderId}
        onSelect={(folderId) => movePlan(data, plan.id, folderId)}
        onClose={() => setMoving(false)}
      />
    </Screen>
  );
}
