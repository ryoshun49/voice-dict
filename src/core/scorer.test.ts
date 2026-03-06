import { describe, it, expect } from 'vitest';
import { scoreCandidates, groupByName, determinePrimaryCategory } from './scorer.js';
import type { ExtractedIdentifier } from '../types.js';

const mockPronunciation = (term: string): string => term.toLowerCase();

describe('groupByName', () => {
  it('groups identifiers with the same name', () => {
    const identifiers: ExtractedIdentifier[] = [
      { name: 'fetchData', category: 'function', filePath: 'a.ts' },
      { name: 'fetchData', category: 'function', filePath: 'b.ts' },
      { name: 'UserProfile', category: 'type', filePath: 'c.ts' },
    ];

    const groups = groupByName(identifiers);
    expect(groups.get('fetchData')).toHaveLength(2);
    expect(groups.get('UserProfile')).toHaveLength(1);
  });

  it('returns empty map for empty input', () => {
    expect(groupByName([])).toEqual(new Map());
  });

  it('handles single identifier', () => {
    const groups = groupByName([
      { name: 'foo', category: 'function', filePath: 'a.ts' },
    ]);
    expect(groups.size).toBe(1);
  });
});

describe('determinePrimaryCategory', () => {
  it('returns most frequent category', () => {
    const ids: ExtractedIdentifier[] = [
      { name: 'x', category: 'function', filePath: 'a.ts' },
      { name: 'x', category: 'function', filePath: 'b.ts' },
      { name: 'x', category: 'type', filePath: 'c.ts' },
    ];
    expect(determinePrimaryCategory(ids)).toBe('function');
  });

  it('returns the category for single entry', () => {
    expect(determinePrimaryCategory([
      { name: 'x', category: 'type', filePath: 'a.ts' },
    ])).toBe('type');
  });

  it('returns first max when tied', () => {
    const ids: ExtractedIdentifier[] = [
      { name: 'x', category: 'function', filePath: 'a.ts' },
      { name: 'x', category: 'type', filePath: 'b.ts' },
    ];
    const result = determinePrimaryCategory(ids);
    expect(['function', 'type']).toContain(result);
  });
});

describe('scoreCandidates', () => {
  it('creates candidates sorted by frequency', () => {
    const identifiers: ExtractedIdentifier[] = [
      { name: 'fetchData', category: 'function', filePath: 'a.ts' },
      { name: 'fetchData', category: 'function', filePath: 'b.ts' },
      { name: 'fetchData', category: 'function', filePath: 'c.ts' },
      { name: 'UserProfile', category: 'type', filePath: 'a.ts' },
    ];

    const candidates = scoreCandidates(identifiers, mockPronunciation);
    expect(candidates).toHaveLength(2);
    expect(candidates[0]?.term).toBe('fetchData');
    expect(candidates[0]?.frequency).toBe(3);
    expect(candidates[1]?.term).toBe('UserProfile');
    expect(candidates[1]?.frequency).toBe(1);
  });

  it('deduplicates files for same identifier', () => {
    const identifiers: ExtractedIdentifier[] = [
      { name: 'fetchData', category: 'function', filePath: 'a.ts' },
      { name: 'fetchData', category: 'function', filePath: 'a.ts' },
    ];

    const candidates = scoreCandidates(identifiers, mockPronunciation);
    expect(candidates[0]?.files).toHaveLength(1);
  });

  it('uses pronunciation generator', () => {
    const identifiers: ExtractedIdentifier[] = [
      { name: 'MyComponent', category: 'component', filePath: 'a.tsx' },
    ];

    const candidates = scoreCandidates(identifiers, (t) => `pron-${t}`);
    expect(candidates[0]?.pronunciation).toBe('pron-MyComponent');
  });

  it('returns empty array for empty input', () => {
    expect(scoreCandidates([], mockPronunciation)).toEqual([]);
  });
});
