import { defineCommand } from 'citty';
import { resolve } from 'node:path';
import { readDictionaryFile, writeDictionaryFile } from '../adapters/index.js';
import { removeEntry, formatDictionaryError } from '../core/index.js';

export const removeCommand = defineCommand({
  meta: {
    name: 'remove',
    description: 'Remove an entry from the dictionary',
  },
  args: {
    term: {
      type: 'positional',
      description: 'The term to remove',
      required: true,
    },
    dir: {
      type: 'string',
      description: 'Project directory (default: cwd)',
      default: '.',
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

    const result = removeEntry(dictResult.value, args.term);
    if (result.isErr()) {
      console.error(`Term "${args.term}" not found in dictionary.`);
      process.exitCode = 1;
      return;
    }

    const writeResult = writeDictionaryFile(dirPath, result.value);
    if (writeResult.isErr()) {
      console.error(`Failed to save: ${formatDictionaryError(writeResult.error)}`);
      process.exitCode = 1;
      return;
    }

    console.log(`Removed "${args.term}" from dictionary.`);
  },
});
