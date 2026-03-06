import { describe, it, expect } from 'vitest';
import {
  shouldInclude,
  JS_KEYWORDS,
  BUILT_INS,
  TS_UTILITY_TYPES,
  REACT_HOOKS,
  COMMON_SHORT_NAMES,
} from './filter.js';

describe('shouldInclude', () => {
  // Short names filtered
  it('filters out single-character names', () => {
    expect(shouldInclude('i')).toBe(false);
    expect(shouldInclude('e')).toBe(false);
  });

  it('filters out two-character names', () => {
    expect(shouldInclude('id')).toBe(false);
    expect(shouldInclude('fn')).toBe(false);
    expect(shouldInclude('ok')).toBe(false);
  });

  // JS keywords filtered
  it('filters out JS array method names', () => {
    expect(shouldInclude('map')).toBe(false);
    expect(shouldInclude('filter')).toBe(false);
    expect(shouldInclude('reduce')).toBe(false);
    expect(shouldInclude('forEach')).toBe(false);
  });

  // Built-ins filtered
  it('filters out JS built-in globals', () => {
    expect(shouldInclude('console')).toBe(false);
    expect(shouldInclude('Promise')).toBe(false);
    expect(shouldInclude('JSON')).toBe(false);
    expect(shouldInclude('Math')).toBe(false);
  });

  // TS utility types filtered
  it('filters out TypeScript utility types', () => {
    expect(shouldInclude('Partial')).toBe(false);
    expect(shouldInclude('Omit')).toBe(false);
    expect(shouldInclude('ReturnType')).toBe(false);
  });

  // React hooks filtered
  it('filters out React hooks', () => {
    expect(shouldInclude('useState')).toBe(false);
    expect(shouldInclude('useEffect')).toBe(false);
    expect(shouldInclude('useMemo')).toBe(false);
  });

  // Common short variable names filtered
  it('filters out common short variable names', () => {
    expect(shouldInclude('args')).toBe(false);
    expect(shouldInclude('data')).toBe(false);
    expect(shouldInclude('ctx')).toBe(false);
    expect(shouldInclude('config')).toBe(false);
  });

  // Valid project identifiers pass through
  it('includes project-specific identifiers', () => {
    expect(shouldInclude('getUserById')).toBe(true);
    expect(shouldInclude('AuthProvider')).toBe(true);
    expect(shouldInclude('fetchUserProfile')).toBe(true);
  });

  it('includes domain-specific names', () => {
    expect(shouldInclude('DictionaryEntry')).toBe(true);
    expect(shouldInclude('scanCandidate')).toBe(true);
    expect(shouldInclude('generatePronunciation')).toBe(true);
  });

  // Edge cases
  it('includes three-character names not in exclude lists', () => {
    expect(shouldInclude('foo')).toBe(true);
    expect(shouldInclude('bar')).toBe(true);
  });

  it('is case-sensitive for built-ins', () => {
    expect(shouldInclude('promise')).toBe(true); // lowercase not in BUILT_INS
    expect(shouldInclude('Promise')).toBe(false); // exact match
  });
});

describe('filter sets are exported as const', () => {
  it('exports JS_KEYWORDS as readonly array', () => {
    expect(JS_KEYWORDS).toContain('map');
    expect(JS_KEYWORDS.length).toBeGreaterThan(0);
  });

  it('exports BUILT_INS as readonly array', () => {
    expect(BUILT_INS).toContain('console');
  });

  it('exports TS_UTILITY_TYPES as readonly array', () => {
    expect(TS_UTILITY_TYPES).toContain('Partial');
  });

  it('exports REACT_HOOKS as readonly array', () => {
    expect(REACT_HOOKS).toContain('useState');
  });

  it('exports COMMON_SHORT_NAMES as readonly array', () => {
    expect(COMMON_SHORT_NAMES).toContain('data');
  });
});
