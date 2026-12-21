import { t } from '@/i18n';
import { nameErrorText } from '@/i18n/labels';
import { MAX_FOLDER_NAME_LENGTH, nameError } from '@/lib/names';
import { NameDialog } from '@/ui';

type FolderNameDialogProps = {
  visible: boolean;
  title: string;
  initialName: string;
  onSubmit: (name: string) => void;
  onClose: () => void;
};

const folderNameProblem = (name: string) => {
  const error = nameError(name, MAX_FOLDER_NAME_LENGTH);
  return error === null ? null : nameErrorText(error, 'folder');
};

/** Asks for the name of a new or renamed folder. */
export function FolderNameDialog(props: FolderNameDialogProps) {
  return (
    <NameDialog {...props} placeholder={t('folder.namePlaceholder')} validate={folderNameProblem} />
  );
}
