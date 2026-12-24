import { Folder } from 'lucide-react-native';

import { t } from '@/i18n';
import { nameErrorText } from '@/i18n/labels';
import { MAX_FOLDER_NAME_LENGTH, nameError } from '@/lib/names';
import { InputDialog } from '@/ui';

type FolderNameDialogProps = {
  visible: boolean;
  title: string;
  initialName: string;
  onSubmit: (name: string) => void;
  onClose: () => void;
};

/** Asks for the name of a new or renamed folder. */
export function FolderNameDialog({ initialName, onSubmit, ...dialog }: FolderNameDialogProps) {
  const submit = (name: string) => {
    const error = nameError(name, MAX_FOLDER_NAME_LENGTH);
    if (error !== null) {
      return nameErrorText(error, 'folder');
    }
    onSubmit(name);
    return null;
  };
  return (
    <InputDialog
      {...dialog}
      icon={Folder}
      initialText={initialName}
      input={{ placeholder: t('folder.namePlaceholder'), autoCapitalize: 'words' }}
      onSubmit={submit}
    />
  );
}
