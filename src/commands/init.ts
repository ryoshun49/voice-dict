import { defineCommand } from 'citty';
import { dictionaryExists, writeDictionaryFile } from '../adapters/index.js';
import { createEmptyDictionary, formatDictionaryError } from '../core/index.js';
import { basename, resolve } from 'node:path';

export const initCommand = defineCommand({
  meta: {
    name: 'init',
    description: 'Initialize .voice-dict/dictionary.json',
  },
  args: {
    dir: {
      type: 'string',
      description: 'Project directory (default: cwd)',
      default: '.',
    },
  },
  run: ({ args }): void => {
    const dirPath = resolve(args.dir);
    if (dictionaryExists(dirPath)) {
      console.log('Dictionary already exists at .voice-dict/dictionary.json');
      return;
    }
    const projectName = basename(dirPath);
    const dict = createEmptyDictionary(projectName);
    const result = writeDictionaryFile(dirPath, dict);
    if (result.isErr()) {
      console.error(`Failed to create dictionary: ${formatDictionaryError(result.error)}`);
      process.exitCode = 1;
      return;
    }
    console.log(`Initialized voice-dict for "${projectName}" at .voice-dict/dictionary.json`);
  },
});
