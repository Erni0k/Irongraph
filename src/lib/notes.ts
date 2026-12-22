/** Any note as stored: trimmed, and null when nothing is left. */
export function normalizeNote(text: string | null): string | null {
  const note = text?.trim() ?? '';
  return note === '' ? null : note;
}
