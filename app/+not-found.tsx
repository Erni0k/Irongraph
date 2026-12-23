import { t } from '@/i18n';
import { NotFoundScreen } from '@/ui';

/** For links that match no route. */
export default function UnknownLink() {
  return <NotFoundScreen title={t('link.notFoundTitle')} message={t('link.notFoundMessage')} />;
}
