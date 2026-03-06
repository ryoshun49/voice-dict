import { defineCommand } from 'citty';
import { resolve } from 'node:path';
import fg from 'fast-glob';
import { readDictionaryFile, writeDictionaryFile, loadParser, detectLanguage, readSourceFile } from '../adapters/index.js';
import {
  extractIdentifiers,
  scoreCandidates,
  generatePronunciation,
  shouldInclude,
  mergeScanResults,
  formatDictionaryError,
} from '../core/index.js';

export const scanCommand = defineCommand({
  meta: {
    name: 'scan',
    description: 'Scan repository for code identifiers',
  },
  args: {
    dir: {
      type: 'string',
      description: 'Project directory (default: cwd)',
      default: '.',
    },
    pattern: {
      type: 'string',
      description: 'Glob pattern for files to scan',
      default: '**/*.{ts,tsx,js,jsx}',
    },
  },
  run: ({ args }): void => {
    const dirPath = resolve(args.dir);
    const dictResult = readDictionaryFile(dirPath);
    if (dictResult.isErr()) {
      console.error('Dictionary not found. Run `voice-dict init` first.');
      process.exitCode = 1;
      return;
    }

    const files = fg.sync(args.pattern, {
      cwd: dirPath,
      ignore: ['**/node_modules/**', '**/dist/**', '**/build/**', '**/.voice-dict/**'],
      absolute: false,
    });

    if (files.length === 0) {
      console.log('No files matched the pattern.');
      return;
    }

    console.log(`Scanning ${files.length} files...`);

    const allIdentifiers: Array<{
      readonly name: string;
      readonly category: 'function' | 'type' | 'variable' | 'constant' | 'component' | 'other';
      readonly filePath: string;
    }> = [];

    for (const file of files) {
      const lang = detectLanguage(file);
      if (!lang) continue;

      const parserResult = loadParser(lang);
      if (parserResult.isErr()) {
        console.warn(`Failed to load parser for ${file}: ${parserResult.error.message}`);
        continue;
      }

      const sourceResult = readSourceFile(resolve(dirPath, file));
      if (sourceResult.isErr()) {
        console.warn(`Failed to read ${file}: ${formatDictionaryError(sourceResult.error)}`);
        continue;
      }

      const tree = parserResult.value.parse(sourceResult.value);
      const extractResult = extractIdentifiers(tree.rootNode, file);
      if (extractResult.isOk()) {
        for (const id of extractResult.value) {
          if (shouldInclude(id.name)) {
            allIdentifiers.push(id);
          }
        }
      }
    }

    const candidates = scoreCandidates(allIdentifiers, generatePronunciation);
    const dict = dictResult.value;
    const existingTerms = new Set(dict.entries.map((e) => e.term));
    const newCandidates = candidates.filter((c) => !existingTerms.has(c.term));

    if (newCandidates.length === 0) {
      console.log('No new identifiers found.');
      return;
    }

    const updated = mergeScanResults(dict, newCandidates);
    const writeResult = writeDictionaryFile(dirPath, updated);
    if (writeResult.isErr()) {
      console.error(`Failed to save dictionary: ${formatDictionaryError(writeResult.error)}`);
      process.exitCode = 1;
      return;
    }

    console.log(`Found ${newCandidates.length} new identifiers (${candidates.length} total scanned).`);
    console.log('Run `voice-dict approve` to review and approve entries.');
  },
});
