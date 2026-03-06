import { describe, it, expect } from 'vitest';
import { exportText } from './text.js';
import type { DictionaryEntry } from '../types.js';

const makeEntry = (
  overrides: Partial<DictionaryEntry> = {},
): DictionaryEntry => ({
  term: 'getUserById',
  pronunciation: 'get user by id',
  category: 'function',
  source: 'scan',
  approved: true,
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
  ...overrides,
});

describe('exportText', () => {
  it('returns one term per line', () => {
    const entries = [
      makeEntry({ term: 'getUserById' }),
      makeEntry({ term: 'fetchData' }),
      makeEntry({ term: 'APIResponse' }),
    ];
    const result = exportText(entries);
    expect(result.isOk()).toBe(true);
    expect(result._unsafeUnwrap()).toBe(
      'getUserById\nfetchData\nAPIResponse',
    );
  });

  it('returns no-entries error for empty array', () => {
    const result = exportText([]);
    expect(result.isErr()).toBe(true);
    expect(result._unsafeUnwrapErr()).toEqual({ kind: 'no-entries' });
  });

  it('only includes approved entries', () => {
    const entries = [
      makeEntry({ term: 'approved1', approved: true }),
      makeEntry({ term: 'unapproved', approved: false }),
      makeEntry({ term: 'approved2', approved: true }),
    ];
    const result = exportText(entries);
    expect(result.isOk()).toBe(true);
    expect(result._unsafeUnwrap()).toBe('approved1\napproved2');
  });

  it('handles single entry without trailing newline', () => {
    const entries = [makeEntry({ term: 'onlyOne' })];
    const result = exportText(entries);
    expect(result.isOk()).toBe(true);
    const output = result._unsafeUnwrap();
    expect(output).toBe('onlyOne');
    expect(output.endsWith('\n')).toBe(false);
  });

  it('returns no-entries when all entries are unapproved', () => {
    const entries = [
      makeEntry({ term: 'a', approved: false }),
      makeEntry({ term: 'b', approved: false }),
    ];
    const result = exportText(entries);
    expect(result.isErr()).toBe(true);
    expect(result._unsafeUnwrapErr()).toEqual({ kind: 'no-entries' });
  });
});
