import { StyleSheet } from 'react-native';

import { t } from '@/i18n';
import { Card, Text } from '@/ui';
import { spacing } from '@/ui/theme';

import { PinnedNoteField } from './PinnedNoteField';

type PinnedNoteCardProps = {
  /** The stored note. Read once: give the card a `key` per exercise. */
  note: string | null;
  onSave: (note: string | null) => void;
};

/** The note pinned to an exercise, with what it is for. */
export function PinnedNoteCard({ note, onSave }: PinnedNoteCardProps) {
  return (
    <Card style={styles.card}>
      <Text variant="headline">{t('exercise.note')}</Text>
      <PinnedNoteField note={note} onSave={onSave} />
      <Text variant="caption" tone="tertiary">
        {t('exercise.noteHint')}
      </Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
});
