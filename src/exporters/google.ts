import { Result, ok, err } from 'neverthrow';
import type { DictionaryEntry, ExportError, IdentifierCategory } from '../types.js';

const BOOST_BY_CATEGORY: Record<IdentifierCategory, number> = {
  function: 15,
  component: 15,
  type: 12,
  variable: 10,
  constant: 10,
  other: 8,
};

export const exportGoogle = (
  entries: readonly DictionaryEntry[],
): Result<string, ExportError> => {
  const approved = entries.filter((e) => e.approved);
  if (approved.length === 0) {
    return err({ kind: 'no-entries' as const });
  }
  const phrases = approved.map((e) => ({
    value: e.term,
    boost: BOOST_BY_CATEGORY[e.category],
  }));
  return ok(JSON.stringify({ phrases }, null, 2));
};
