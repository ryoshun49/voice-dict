import { mkdtempSync, mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { describe, it, expect } from 'vitest';
import {
  readDictionaryFile,
  writeDictionaryFile,
  dictionaryExists,
} from './file-system.js';
import type { DictionaryFile } from '../types.js';

const makeTmpDir = (): string =>
  mkdtempSync(join(tmpdir(), 'voice-dict-test-'));

const validDict: DictionaryFile = {
  version: 1,
  entries: [
    {
      term: 'useState',
      pronunciation: 'ユーズステート',
      category: 'function',
      source: 'scan',
      approved: true,
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    },
  ],
  metadata: {
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    projectName: 'test-project',
  },
};

describe('readDictionaryFile', () => {
  it('should read and parse a valid dictionary file', () => {
    const dir = makeTmpDir();
    const dictDir = join(dir, '.voice-dict');
    mkdirSync(dictDir, { recursive: true });
    writeFileSync(join(dictDir, 'dictionary.json'), JSON.stringify(validDict));

    const result = readDictionaryFile(dir);
    expect(result.isOk()).toBe(true);
    expect(result._unsafeUnwrap()).toEqual(validDict);
  });

  it('should return file-not-found error for missing file', () => {
    const dir = makeTmpDir();
    const result = readDictionaryFile(dir);
    expect(result.isErr()).toBe(true);
    const error = result._unsafeUnwrapErr();
    expect(error.kind).toBe('file-not-found');
  });

  it('should return parse-error for invalid JSON', () => {
    const dir = makeTmpDir();
    const dictDir = join(dir, '.voice-dict');
    mkdirSync(dictDir, { recursive: true });
    writeFileSync(join(dictDir, 'dictionary.json'), '{ broken json');

    const result = readDictionaryFile(dir);
    expect(result.isErr()).toBe(true);
    const error = result._unsafeUnwrapErr();
    expect(error.kind).toBe('parse-error');
  });

  it('should return parse-error for valid JSON but invalid schema', () => {
    const dir = makeTmpDir();
    const dictDir = join(dir, '.voice-dict');
    mkdirSync(dictDir, { recursive: true });
    writeFileSync(
      join(dictDir, 'dictionary.json'),
      JSON.stringify({ version: 999, entries: 'not-array' }),
    );

    const result = readDictionaryFile(dir);
    expect(result.isErr()).toBe(true);
    const error = result._unsafeUnwrapErr();
    expect(error.kind).toBe('parse-error');
  });
});

describe('writeDictionaryFile', () => {
  it('should create directory and write file', () => {
    const dir = makeTmpDir();
    const result = writeDictionaryFile(dir, validDict);
    expect(result.isOk()).toBe(true);

    const filePath = join(dir, '.voice-dict', 'dictionary.json');
    expect(existsSync(filePath)).toBe(true);
  });

  it('should overwrite existing file', () => {
    const dir = makeTmpDir();
    writeDictionaryFile(dir, validDict);

    const updated: DictionaryFile = {
      ...validDict,
      metadata: { ...validDict.metadata, projectName: 'updated' },
    };
    const result = writeDictionaryFile(dir, updated);
    expect(result.isOk()).toBe(true);

    const readBack = readDictionaryFile(dir);
    expect(readBack._unsafeUnwrap().metadata.projectName).toBe('updated');
  });

  it('should produce a file that can be read back', () => {
    const dir = makeTmpDir();
    writeDictionaryFile(dir, validDict);

    const readBack = readDictionaryFile(dir);
    expect(readBack.isOk()).toBe(true);
    expect(readBack._unsafeUnwrap()).toEqual(validDict);
  });
});

describe('dictionaryExists', () => {
  it('should return false when no dictionary exists', () => {
    const dir = makeTmpDir();
    expect(dictionaryExists(dir)).toBe(false);
  });

  it('should return true when dictionary file exists', () => {
    const dir = makeTmpDir();
    writeDictionaryFile(dir, validDict);
    expect(dictionaryExists(dir)).toBe(true);
  });

  it('should return false when directory exists but file does not', () => {
    const dir = makeTmpDir();
    mkdirSync(join(dir, '.voice-dict'), { recursive: true });
    expect(dictionaryExists(dir)).toBe(false);
  });
});
