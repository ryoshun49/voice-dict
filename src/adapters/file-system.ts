import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ok, err, type Result } from 'neverthrow';
import { dictionaryFileSchema } from '../core/index.js';
import type { DictionaryFile, DictionaryError } from '../types.js';

const DICT_DIR = '.voice-dict';
const DICT_FILE = 'dictionary.json';

const getDictPath = (dirPath: string): string =>
  join(dirPath, DICT_DIR, DICT_FILE);

const getDictDir = (dirPath: string): string =>
  join(dirPath, DICT_DIR);

export const readDictionaryFile = (
  dirPath: string,
): Result<DictionaryFile, DictionaryError> => {
  const filePath = getDictPath(dirPath);
  try {
    const raw = readFileSync(filePath, 'utf-8');
    const json: unknown = JSON.parse(raw);
    const result = dictionaryFileSchema.safeParse(json);
    if (!result.success) {
      return err({ kind: 'parse-error', message: result.error.message });
    }
    return ok(result.data);
  } catch (e) {
    if (isNodeError(e) && e.code === 'ENOENT') {
      return err({ kind: 'file-not-found', path: filePath });
    }
    if (e instanceof SyntaxError) {
      return err({ kind: 'parse-error', message: e.message });
    }
    return err({
      kind: 'parse-error',
      message: e instanceof Error ? e.message : String(e),
    });
  }
};

export const writeDictionaryFile = (
  dirPath: string,
  data: DictionaryFile,
): Result<void, DictionaryError> => {
  const dictDir = getDictDir(dirPath);
  const filePath = getDictPath(dirPath);
  try {
    if (!existsSync(dictDir)) {
      mkdirSync(dictDir, { recursive: true });
    }
    const content = JSON.stringify(data, null, 2) + '\n';
    writeFileSync(filePath, content, 'utf-8');
    return ok(undefined);
  } catch (e) {
    return err({
      kind: 'write-error',
      message: e instanceof Error ? e.message : String(e),
    });
  }
};

export const dictionaryExists = (dirPath: string): boolean =>
  existsSync(getDictPath(dirPath));

export const readSourceFile = (filePath: string): Result<string, DictionaryError> => {
  try {
    return ok(readFileSync(filePath, 'utf-8'));
  } catch (e) {
    return err({
      kind: 'parse-error',
      message: e instanceof Error ? e.message : String(e),
    });
  }
};

const isNodeError = (e: unknown): e is Error & { readonly code: string } =>
  e instanceof Error && 'code' in e;
