import { SearchX } from 'lucide-react-native';

import { BackButton } from './BackButton';
import { EmptyState } from './EmptyState';
import { Screen } from './Screen';

type NotFoundScreenProps = {
  title: string;
  message: string;
};

/** Shown when a route names a row that no longer exists, e.g. right after deleting it. */
export function NotFoundScreen({ title, message }: NotFoundScreenProps) {
  return (
    <Screen title="" leading={<BackButton />}>
      <EmptyState icon={SearchX} title={title} message={message} />
    </Screen>
  );
}
