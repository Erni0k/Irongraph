import { useLocalSearchParams, useRouter } from 'expo-router';

import { data } from '@/db/client';
import { inTransaction } from '@/db/repositories/context';
import { createCustomExercise } from '@/db/repositories/exercises';
import { saveImportMapping } from '@/db/repositories/importMappings';
import { ExerciseForm } from '@/features/exercises/components/ExerciseForm';
import { useExercise } from '@/features/exercises/useExercises';
import { t } from '@/i18n';
import { EXERCISE_TYPES } from '@/lib/exerciseCatalog';
import { isOneOf } from '@/lib/guards';
import { importedExerciseDraft } from '@/lib/importReview';

type Params = {
  /** The name in the file. */
  name: string;
  /** The types that can hold its sets, separated by commas, the best guess first. */
  types: string;
  /** The most similar exercise, if there is one. */
  closestId?: string;
};

/** Creates the exercise that a name in the imported file stands for. */
export function ImportExerciseScreen() {
  const { name, closestId = '', ...params } = useLocalSearchParams<Params>();
  const types = params.types.split(',').filter((type) => isOneOf(EXERCISE_TYPES, type));
  const router = useRouter();
  const closest = useExercise(closestId);
  return (
    <ExerciseForm
      title={t('exerciseForm.createTitle')}
      initial={importedExerciseDraft(name, types, closest)}
      types={types}
      save={async (value) =>
        inTransaction(data, (tx) => {
          const { id } = createCustomExercise(tx, value);
          saveImportMapping(tx, 'hevy', name, id);
          return id;
        })
      }
      onSaved={() => router.back()}
    />
  );
}
