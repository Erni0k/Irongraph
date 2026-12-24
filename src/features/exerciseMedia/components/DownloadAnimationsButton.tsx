import { Download } from 'lucide-react-native';

import { t } from '@/i18n';
import { Button } from '@/ui';

import { addAnimationsFromDownload, useAnimationsState } from '../animations';

/** Downloads the animations of all exercises. Shows how far adding them is, from a file as well. */
export function DownloadAnimationsButton() {
  const { progress } = useAnimationsState();
  return (
    <Button
      label={
        progress === null
          ? t('animations.download')
          : t('animations.adding', { percent: Math.round(progress * 100) })
      }
      icon={Download}
      disabled={progress !== null}
      onPress={() => void addAnimationsFromDownload()}
    />
  );
}
