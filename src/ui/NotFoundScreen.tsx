import { SearchX } from 'lucide-react-native';

import { BackButton } from './BackButton';
import { EmptyState } from './EmptyState';
import { Screen } from './Screen';

type NotFoundScreenProps = {
  title: string;
  message: string;
};

/** For links that lead nowhere, and routes to a row that is gone, e.g. right after deleting it. */
export function NotFoundScreen({ title, message }: NotFoundScreenProps) {
  return (
    <Screen title="" leading={<BackButton />}>
      <EmptyState icon={SearchX} title={title} message={message} />
    </Screen>
  );
}
