import { describe, it, expect } from 'vitest';
import { exportWhisper } from './whisper.js';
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

describe('exportWhisper', () => {
  it('returns comma-separated terms for approved entries', () => {
    const entries = [
      makeEntry({ term: 'getUserById' }),
      makeEntry({ term: 'fetchData' }),
      makeEntry({ term: 'APIResponse' }),
    ];
    const result = exportWhisper(entries);
    expect(result.isOk()).toBe(true);
    expect(result._unsafeUnwrap()).toBe('getUserById, fetchData, APIResponse');
  });

  it('returns no-entries error for empty array', () => {
    const result = exportWhisper([]);
    expect(result.isErr()).toBe(true);
    expect(result._unsafeUnwrapErr()).toEqual({ kind: 'no-entries' });
  });

  it('only includes approved entries', () => {
    const entries = [
      makeEntry({ term: 'approved1', approved: true }),
      makeEntry({ term: 'unapproved', approved: false }),
      makeEntry({ term: 'approved2', approved: true }),
    ];
    const result = exportWhisper(entries);
    expect(result.isOk()).toBe(true);
    expect(result._unsafeUnwrap()).toBe('approved1, approved2');
  });

  it('handles single entry', () => {
    const entries = [makeEntry({ term: 'onlyOne' })];
    const result = exportWhisper(entries);
    expect(result.isOk()).toBe(true);
    expect(result._unsafeUnwrap()).toBe('onlyOne');
  });

  it('returns no-entries when all entries are unapproved', () => {
    const entries = [
      makeEntry({ term: 'a', approved: false }),
      makeEntry({ term: 'b', approved: false }),
    ];
    const result = exportWhisper(entries);
    expect(result.isErr()).toBe(true);
    expect(result._unsafeUnwrapErr()).toEqual({ kind: 'no-entries' });
  });
});
