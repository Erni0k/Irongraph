import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { StyleSheet } from 'react-native';

import { t } from '@/i18n';
import { MAX_EXERCISE_NOTE_LENGTH, normalizeExerciseNote } from '@/lib/exerciseDraft';
import { Card, Text, TextField } from '@/ui';
import { spacing } from '@/ui/theme';

type PinnedNoteCardProps = {
  /** The stored note. Read once: give the card a `key` per exercise. */
  note: string | null;
  onSave: (note: string | null) => void;
};

/**
 * The note pinned to an exercise. Saved when the field loses focus or the screen closes,
 * not on every key, so typing does not rewrite the row (and re-read every list) each time.
 */
export function PinnedNoteCard({ note, onSave }: PinnedNoteCardProps) {
  const [text, setText] = useState(note ?? '');
  // Typed text not saved yet; null once it is.
  const pending = useRef<string | null>(null);

  const save = () => {
    if (pending.current !== null) {
      onSave(normalizeExerciseNote(pending.current));
      pending.current = null;
    }
  };

  // Saves what is still pending when the screen closes with the field focused.
  const saveOnClose = useEffectEvent(save);
  useEffect(() => () => saveOnClose(), []);

  const onChangeText = (next: string) => {
    setText(next);
    pending.current = next;
  };

  return (
    <Card style={styles.card}>
      <Text variant="headline">{t('exercise.note')}</Text>
      <TextField
        value={text}
        onChangeText={onChangeText}
        onBlur={save}
        placeholder={t('exercise.notePlaceholder')}
        accessibilityLabel={t('exercise.note')}
        maxLength={MAX_EXERCISE_NOTE_LENGTH}
        multiline
      />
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
