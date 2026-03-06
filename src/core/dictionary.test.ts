import { describe, it, expect } from 'vitest';
import {
  createEmptyDictionary,
  addEntry,
  removeEntry,
  getApprovedEntries,
  getPendingEntries,
  approveEntry,
  candidatesToEntries,
  mergeScanResults,
} from './dictionary.js';
import type { DictionaryEntry, DictionaryFile, ScanCandidate } from '../types.js';

const makeEntry = (
  term: string,
  overrides: Partial<DictionaryEntry> = {},
): DictionaryEntry => ({
  term,
  pronunciation: `${term}読み`,
  category: 'function',
  source: 'scan',
  approved: false,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  ...overrides,
});

const makeDict = (entries: readonly DictionaryEntry[] = []): DictionaryFile => ({
  version: 1,
  entries: [...entries],
  metadata: {
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    projectName: 'test',
  },
});

const makeCandidate = (
  term: string,
  overrides: Partial<ScanCandidate> = {},
): ScanCandidate => ({
  term,
  pronunciation: `${term}読み`,
  category: 'function',
  frequency: 1,
  files: ['src/index.ts'],
  ...overrides,
});

describe('createEmptyDictionary', () => {
  it('should create a dictionary with version 1', () => {
    const dict = createEmptyDictionary('my-project');
    expect(dict.version).toBe(1);
  });

  it('should have empty entries array', () => {
    const dict = createEmptyDictionary('my-project');
    expect(dict.entries).toEqual([]);
  });

  it('should set the project name in metadata', () => {
    const dict = createEmptyDictionary('my-project');
    expect(dict.metadata.projectName).toBe('my-project');
  });

  it('should set createdAt and updatedAt to ISO strings', () => {
    const dict = createEmptyDictionary('test');
    expect(dict.metadata.createdAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(dict.metadata.updatedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });
});

describe('addEntry', () => {
  it('should add a new entry to the dictionary', () => {
    const dict = makeDict();
    const entry = makeEntry('useState');
    const result = addEntry(dict, entry);
    expect(result.isOk()).toBe(true);
    expect(result._unsafeUnwrap().entries).toHaveLength(1);
    expect(result._unsafeUnwrap().entries[0]!.term).toBe('useState');
  });

  it('should return already-exists error for duplicate term', () => {
    const dict = makeDict([makeEntry('useState')]);
    const entry = makeEntry('useState');
    const result = addEntry(dict, entry);
    expect(result.isErr()).toBe(true);
    expect(result._unsafeUnwrapErr().kind).toBe('already-exists');
  });

  it('should not mutate the original dictionary', () => {
    const dict = makeDict();
    const entry = makeEntry('useState');
    addEntry(dict, entry);
    expect(dict.entries).toHaveLength(0);
  });
});

describe('removeEntry', () => {
  it('should remove an existing entry', () => {
    const dict = makeDict([makeEntry('useState'), makeEntry('useEffect')]);
    const result = removeEntry(dict, 'useState');
    expect(result.isOk()).toBe(true);
    expect(result._unsafeUnwrap().entries).toHaveLength(1);
    expect(result._unsafeUnwrap().entries[0]!.term).toBe('useEffect');
  });

  it('should return not-found error for non-existing term', () => {
    const dict = makeDict();
    const result = removeEntry(dict, 'nonExistent');
    expect(result.isErr()).toBe(true);
    expect(result._unsafeUnwrapErr().kind).toBe('not-found');
  });

  it('should not mutate the original dictionary', () => {
    const dict = makeDict([makeEntry('useState')]);
    removeEntry(dict, 'useState');
    expect(dict.entries).toHaveLength(1);
  });
});

describe('getApprovedEntries', () => {
  it('should return only approved entries', () => {
    const dict = makeDict([
      makeEntry('a', { approved: true }),
      makeEntry('b', { approved: false }),
      makeEntry('c', { approved: true }),
    ]);
    const approved = getApprovedEntries(dict);
    expect(approved).toHaveLength(2);
    expect(approved.map((e) => e.term)).toEqual(['a', 'c']);
  });

  it('should return empty array when no entries are approved', () => {
    const dict = makeDict([makeEntry('a'), makeEntry('b')]);
    expect(getApprovedEntries(dict)).toHaveLength(0);
  });

  it('should return empty array for empty dictionary', () => {
    const dict = makeDict();
    expect(getApprovedEntries(dict)).toHaveLength(0);
  });
});

describe('getPendingEntries', () => {
  it('should return only unapproved entries', () => {
    const dict = makeDict([
      makeEntry('a', { approved: true }),
      makeEntry('b', { approved: false }),
    ]);
    const pending = getPendingEntries(dict);
    expect(pending).toHaveLength(1);
    expect(pending[0]!.term).toBe('b');
  });

  it('should return all entries when none are approved', () => {
    const dict = makeDict([makeEntry('a'), makeEntry('b')]);
    expect(getPendingEntries(dict)).toHaveLength(2);
  });

  it('should return empty array when all entries are approved', () => {
    const dict = makeDict([
      makeEntry('a', { approved: true }),
      makeEntry('b', { approved: true }),
    ]);
    expect(getPendingEntries(dict)).toHaveLength(0);
  });
});

describe('approveEntry', () => {
  it('should mark entry as approved', () => {
    const dict = makeDict([makeEntry('useState')]);
    const result = approveEntry(dict, 'useState');
    expect(result.isOk()).toBe(true);
    expect(result._unsafeUnwrap().entries[0]!.approved).toBe(true);
  });

  it('should return not-found error for non-existing term', () => {
    const dict = makeDict();
    const result = approveEntry(dict, 'nonExistent');
    expect(result.isErr()).toBe(true);
    expect(result._unsafeUnwrapErr().kind).toBe('not-found');
  });

  it('should not mutate the original dictionary', () => {
    const dict = makeDict([makeEntry('useState')]);
    approveEntry(dict, 'useState');
    expect(dict.entries[0]!.approved).toBe(false);
  });
});

describe('candidatesToEntries', () => {
  it('should convert candidates to unapproved scan entries', () => {
    const candidates = [makeCandidate('useState')];
    const entries = candidatesToEntries(candidates);
    expect(entries).toHaveLength(1);
    expect(entries[0]!.source).toBe('scan');
    expect(entries[0]!.approved).toBe(false);
  });

  it('should preserve term, pronunciation, and category', () => {
    const candidates = [makeCandidate('myVar', { category: 'variable', pronunciation: 'マイバー' })];
    const entries = candidatesToEntries(candidates);
    expect(entries[0]!.term).toBe('myVar');
    expect(entries[0]!.pronunciation).toBe('マイバー');
    expect(entries[0]!.category).toBe('variable');
  });

  it('should return empty array for empty input', () => {
    expect(candidatesToEntries([])).toEqual([]);
  });
});

describe('mergeScanResults', () => {
  it('should add new candidates that do not exist in dictionary', () => {
    const dict = makeDict([makeEntry('existing')]);
    const candidates = [makeCandidate('newTerm')];
    const merged = mergeScanResults(dict, candidates);
    expect(merged.entries).toHaveLength(2);
    expect(merged.entries[1]!.term).toBe('newTerm');
  });

  it('should skip candidates that already exist in dictionary', () => {
    const dict = makeDict([makeEntry('useState')]);
    const candidates = [makeCandidate('useState'), makeCandidate('useEffect')];
    const merged = mergeScanResults(dict, candidates);
    expect(merged.entries).toHaveLength(2);
    expect(merged.entries.map((e) => e.term)).toEqual(['useState', 'useEffect']);
  });

  it('should not mutate the original dictionary', () => {
    const dict = makeDict([makeEntry('a')]);
    mergeScanResults(dict, [makeCandidate('b')]);
    expect(dict.entries).toHaveLength(1);
  });

  it('should handle empty candidates array', () => {
    const dict = makeDict([makeEntry('a')]);
    const merged = mergeScanResults(dict, []);
    expect(merged.entries).toHaveLength(1);
  });
});
