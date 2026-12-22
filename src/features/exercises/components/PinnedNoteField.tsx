import { useEffect, useEffectEvent, useRef, useState, type Ref } from 'react';

import { t } from '@/i18n';
import { MAX_EXERCISE_NOTE_LENGTH } from '@/lib/exerciseDraft';
import { normalizeNote } from '@/lib/notes';
import { TextField, type TextFieldInstance } from '@/ui';

type PinnedNoteFieldProps = {
  /** The stored note. Read once: give the field a `key` per exercise. */
  note: string | null;
  onSave: (note: string | null) => void;
  ref?: Ref<TextFieldInstance>;
};

/**
 * The note pinned to an exercise. Saved when the field loses focus or the screen closes,
 * not on every key, so typing does not rewrite the row (and re-read every list) each time.
 */
export function PinnedNoteField({ note, onSave, ref }: PinnedNoteFieldProps) {
  const [text, setText] = useState(note ?? '');
  // Typed text not saved yet; null once it is.
  const pending = useRef<string | null>(null);

  const save = () => {
    if (pending.current !== null) {
      onSave(normalizeNote(pending.current));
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
    <TextField
      ref={ref}
      value={text}
      onChangeText={onChangeText}
      onBlur={save}
      placeholder={t('exercise.notePlaceholder')}
      accessibilityLabel={t('exercise.note')}
      maxLength={MAX_EXERCISE_NOTE_LENGTH}
      multiline
    />
  );
}
