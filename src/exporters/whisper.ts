import { Result, ok, err } from 'neverthrow';
import type { DictionaryEntry, ExportError } from '../types.js';

export const exportWhisper = (
  entries: readonly DictionaryEntry[],
): Result<string, ExportError> => {
  const approved = entries.filter((e) => e.approved);
  if (approved.length === 0) {
    return err({ kind: 'no-entries' as const });
  }
  return ok(approved.map((e) => e.term).join(', '));
};
