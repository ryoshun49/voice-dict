import { describe, it, expect } from 'vitest';
import { exportGoogle } from './google.js';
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

describe('exportGoogle', () => {
  it('assigns correct boost values by category', () => {
    const entries = [
      makeEntry({ term: 'myFunc', category: 'function' }),
      makeEntry({ term: 'MyType', category: 'type' }),
      makeEntry({ term: 'myVar', category: 'variable' }),
      makeEntry({ term: 'MY_CONST', category: 'constant' }),
      makeEntry({ term: 'MyComponent', category: 'component' }),
      makeEntry({ term: 'something', category: 'other' }),
    ];
    const result = exportGoogle(entries);
    expect(result.isOk()).toBe(true);
    const parsed = JSON.parse(result._unsafeUnwrap()) as {
      phrases: { value: string; boost: number }[];
    };
    expect(parsed.phrases).toEqual([
      { value: 'myFunc', boost: 15 },
      { value: 'MyType', boost: 12 },
      { value: 'myVar', boost: 10 },
      { value: 'MY_CONST', boost: 10 },
      { value: 'MyComponent', boost: 15 },
      { value: 'something', boost: 8 },
    ]);
  });

  it('returns no-entries error for empty array', () => {
    const result = exportGoogle([]);
    expect(result.isErr()).toBe(true);
    expect(result._unsafeUnwrapErr()).toEqual({ kind: 'no-entries' });
  });

  it('produces valid parseable JSON', () => {
    const entries = [makeEntry({ term: 'test' })];
    const result = exportGoogle(entries);
    expect(result.isOk()).toBe(true);
    expect(() => JSON.parse(result._unsafeUnwrap())).not.toThrow();
  });

  it('only includes approved entries', () => {
    const entries = [
      makeEntry({ term: 'approved', approved: true, category: 'function' }),
      makeEntry({ term: 'unapproved', approved: false, category: 'type' }),
    ];
    const result = exportGoogle(entries);
    expect(result.isOk()).toBe(true);
    const parsed = JSON.parse(result._unsafeUnwrap()) as {
      phrases: { value: string; boost: number }[];
    };
    expect(parsed.phrases).toHaveLength(1);
    expect(parsed.phrases[0]).toEqual({ value: 'approved', boost: 15 });
  });

  it('returns no-entries when all entries are unapproved', () => {
    const entries = [
      makeEntry({ term: 'a', approved: false }),
      makeEntry({ term: 'b', approved: false }),
    ];
    const result = exportGoogle(entries);
    expect(result.isErr()).toBe(true);
    expect(result._unsafeUnwrapErr()).toEqual({ kind: 'no-entries' });
  });
});
