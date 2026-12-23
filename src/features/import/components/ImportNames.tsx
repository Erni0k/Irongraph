import { useRouter } from 'expo-router';
import { Check, Plus, Search } from 'lucide-react-native';
import { useState } from 'react';

import { data } from '@/db/client';
import type { Exercise } from '@/db/repositories/exercises';
import { saveImportMapping } from '@/db/repositories/importMappings';
import { SingleExercisePicker } from '@/features/exercises/ExercisePicker';
import { t } from '@/i18n';
import { ActionSheet, type SheetAction } from '@/ui';

import type { ExerciseReview } from '../useImportReview';
import { ImportNameList } from './ImportNameList';

type ImportNamesProps = {
  undecided: readonly ExerciseReview[];
  matched: readonly ExerciseReview[];
};

/** The names from the file, and everything that changes what they become. */
export function ImportNames({ undecided, matched }: ImportNamesProps) {
  const router = useRouter();
  /** What is open on top of the lists, and for which name. */
  const [step, setStep] = useState<{ kind: 'menu' | 'picker'; review: ExerciseReview } | null>(
    null,
  );
  const close = () => setStep(null);
  const openMenu = (review: ExerciseReview) => setStep({ kind: 'menu', review });

  const decide = ({ name }: ExerciseReview, exercise: Exercise) =>
    saveImportMapping(data, 'hevy', name, exercise.id);

  const actionsFor = (review: ExerciseReview): SheetAction[] => {
    const { name, types, match } = review;
    const closest = match.certainty === 'none' ? null : match.exercise;
    return [
      ...(match.certainty === 'unsure'
        ? [
            {
              key: 'use',
              label: t('import.useSuggestion', { name: match.exercise.name }),
              icon: Check,
              onPress: () => decide(review, match.exercise),
            },
          ]
        : []),
      {
        key: 'pick',
        label: t('import.pickExercise'),
        icon: Search,
        onPress: () => setStep({ kind: 'picker', review }),
      },
      {
        key: 'create',
        label: t('import.createExercise'),
        icon: Plus,
        onPress: () =>
          router.push({
            pathname: '/import/exercise',
            params: { name, types: types.join(), closestId: closest?.id },
          }),
      },
    ];
  };

  return (
    <>
      <ImportNameList
        title={t('import.toDecide')}
        hint={t('import.toDecideHint')}
        names={undecided}
        onPress={openMenu}
      />
      <ImportNameList
        title={t('import.matched')}
        hint={t('import.matchedHint')}
        names={matched}
        onPress={openMenu}
      />
      <ActionSheet
        visible={step?.kind === 'menu'}
        title={step?.review.name ?? ''}
        actions={step === null ? [] : actionsFor(step.review)}
        onClose={close}
      />
      <SingleExercisePicker
        visible={step?.kind === 'picker'}
        title={t('import.pickExercise')}
        types={step?.review.types}
        onClose={close}
        onPick={(exercise) => {
          if (step !== null) {
            decide(step.review, exercise);
          }
          close();
        }}
      />
    </>
  );
}
