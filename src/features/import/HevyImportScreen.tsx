import { usePreventRemove } from 'expo-router';
import { TriangleAlert } from 'lucide-react-native';
import { useState } from 'react';

import { data } from '@/db/client';
import { importWorkouts, type ImportResult } from '@/db/importWorkouts';
import { t } from '@/i18n';
import type { HevyFile } from '@/lib/hevyExport';
import type { ImportTarget } from '@/lib/workoutImport';
import { showDialog } from '@/ui';

import { ImportGuide } from './components/ImportGuide';
import { ImportProgress } from './components/ImportProgress';
import { ImportReview } from './components/ImportReview';
import { ImportSummary } from './components/ImportSummary';

type Step =
  | { kind: 'guide' }
  | { kind: 'review'; file: HevyFile }
  | { kind: 'running'; fraction: number }
  | { kind: 'done'; result: ImportResult; skippedRows: number };

/** Import from Hevy (SPEC §13): choose the file, settle its exercises, import, see what came in. */
export function HevyImportScreen() {
  const [step, setStep] = useState<Step>({ kind: 'guide' });
  usePreventRemove(step.kind === 'running', () => {});

  const run = async (file: HevyFile, targets: ReadonlyMap<string, ImportTarget>) => {
    try {
      const result = await importWorkouts(data, file.workouts, {
        targets,
        defaultName: t('workout.defaultName'),
        onProgress: async (fraction) => {
          setStep({ kind: 'running', fraction });
          // Writing blocks the app for a moment, so let it show the progress first.
          await new Promise(requestAnimationFrame);
        },
      });
      setStep({ kind: 'done', result, skippedRows: file.skippedRows });
    } catch (error) {
      console.warn('Import failed', error);
      setStep({ kind: 'review', file });
      showDialog({
        icon: TriangleAlert,
        title: t('import.failedTitle'),
        message: t('import.failedMessage'),
      });
    }
  };

  switch (step.kind) {
    case 'guide':
      return <ImportGuide onRead={(file) => setStep({ kind: 'review', file })} />;
    case 'review':
      return <ImportReview file={step.file} onImport={(targets) => void run(step.file, targets)} />;
    case 'running':
      return <ImportProgress fraction={step.fraction} />;
    case 'done':
      return <ImportSummary result={step.result} skippedRows={step.skippedRows} />;
  }
}
