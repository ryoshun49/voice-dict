import { ok, err, type Result } from 'neverthrow';
import type {
  DictionaryFile,
  DictionaryEntry,
  DictionaryError,
  ScanCandidate,
} from '../types.js';

export const createEmptyDictionary = (projectName: string): DictionaryFile => {
  const now = new Date().toISOString();
  return {
    version: 1,
    entries: [],
    metadata: {
      createdAt: now,
      updatedAt: now,
      projectName,
    },
  };
};

export const addEntry = (
  dict: DictionaryFile,
  entry: DictionaryEntry,
): Result<DictionaryFile, DictionaryError> => {
  const exists = dict.entries.some((e) => e.term === entry.term);
  if (exists) {
    return err({ kind: 'already-exists', term: entry.term });
  }
  return ok({
    ...dict,
    entries: [...dict.entries, entry],
    metadata: { ...dict.metadata, updatedAt: new Date().toISOString() },
  });
};

export const removeEntry = (
  dict: DictionaryFile,
  term: string,
): Result<DictionaryFile, DictionaryError> => {
  const index = dict.entries.findIndex((e) => e.term === term);
  if (index === -1) {
    return err({ kind: 'not-found', term });
  }
  return ok({
    ...dict,
    entries: dict.entries.filter((e) => e.term !== term),
    metadata: { ...dict.metadata, updatedAt: new Date().toISOString() },
  });
};

export const getApprovedEntries = (
  dict: DictionaryFile,
): readonly DictionaryEntry[] =>
  dict.entries.filter((e) => e.approved);

export const getPendingEntries = (
  dict: DictionaryFile,
): readonly DictionaryEntry[] =>
  dict.entries.filter((e) => !e.approved);

export const approveEntry = (
  dict: DictionaryFile,
  term: string,
): Result<DictionaryFile, DictionaryError> => {
  const index = dict.entries.findIndex((e) => e.term === term);
  if (index === -1) {
    return err({ kind: 'not-found', term });
  }
  const now = new Date().toISOString();
  return ok({
    ...dict,
    entries: dict.entries.map((e) =>
      e.term === term ? { ...e, approved: true, updatedAt: now } : e,
    ),
    metadata: { ...dict.metadata, updatedAt: now },
  });
};

export const candidatesToEntries = (
  candidates: readonly ScanCandidate[],
): readonly DictionaryEntry[] => {
  const now = new Date().toISOString();
  return candidates.map((c) => ({
    term: c.term,
    pronunciation: c.pronunciation,
    category: c.category,
    source: 'scan' as const,
    approved: false,
    createdAt: now,
    updatedAt: now,
  }));
};

export const mergeScanResults = (
  dict: DictionaryFile,
  candidates: readonly ScanCandidate[],
): DictionaryFile => {
  const existingTerms = new Set(dict.entries.map((e) => e.term));
  const newCandidates = candidates.filter((c) => !existingTerms.has(c.term));
  const newEntries = candidatesToEntries(newCandidates);
  return {
    ...dict,
    entries: [...dict.entries, ...newEntries],
    metadata: { ...dict.metadata, updatedAt: new Date().toISOString() },
  };
};
