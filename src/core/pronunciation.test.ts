import { describe, it, expect } from 'vitest';
import { generatePronunciation } from './pronunciation.js';

describe('generatePronunciation', () => {
  // camelCase
  it('splits camelCase identifiers', () => {
    expect(generatePronunciation('getUserById')).toBe('get user by id');
  });

  it('splits simple camelCase', () => {
    expect(generatePronunciation('onClick')).toBe('on click');
  });

  // PascalCase
  it('splits PascalCase identifiers', () => {
    expect(generatePronunciation('AuthProvider')).toBe('auth provider');
  });

  // SCREAMING_SNAKE_CASE
  it('splits SCREAMING_SNAKE_CASE identifiers', () => {
    expect(generatePronunciation('API_BASE_URL')).toBe('api base url');
  });

  // kebab-case
  it('splits kebab-case identifiers', () => {
    expect(generatePronunciation('my-component-name')).toBe('my component name');
  });

  // Acronym-aware splitting
  it('handles XMLHttpRequest', () => {
    expect(generatePronunciation('XMLHttpRequest')).toBe('xml http request');
  });

  it('handles HTMLParser', () => {
    expect(generatePronunciation('HTMLParser')).toBe('html parser');
  });

  it('handles getAPIKey', () => {
    expect(generatePronunciation('getAPIKey')).toBe('get api key');
  });

  it('handles myXMLParser', () => {
    expect(generatePronunciation('myXMLParser')).toBe('my xml parser');
  });

  it('handles isHTTPSEnabled', () => {
    expect(generatePronunciation('isHTTPSEnabled')).toBe('is https enabled');
  });

  // Edge cases
  it('handles single word', () => {
    expect(generatePronunciation('hello')).toBe('hello');
  });

  it('handles all caps single word', () => {
    expect(generatePronunciation('API')).toBe('api');
  });

  it('handles useState', () => {
    expect(generatePronunciation('useState')).toBe('use state');
  });

  it('handles empty string', () => {
    expect(generatePronunciation('')).toBe('');
  });

  it('handles snake_case with lowercase', () => {
    expect(generatePronunciation('my_variable_name')).toBe('my variable name');
  });
});
