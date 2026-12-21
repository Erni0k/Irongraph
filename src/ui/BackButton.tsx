import { useRouter } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';

import { t } from '@/i18n';

import { IconButton } from './IconButton';

/** Round header button that goes back one screen. */
export function BackButton() {
  const router = useRouter();
  return (
    <IconButton icon={ChevronLeft} accessibilityLabel={t('common.back')} onPress={router.back} />
  );
}
