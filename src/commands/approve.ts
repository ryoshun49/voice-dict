import { defineCommand } from 'citty';
import { resolve } from 'node:path';
import { confirm } from '@inquirer/prompts';
import { readDictionaryFile, writeDictionaryFile } from '../adapters/index.js';
import { getPendingEntries, approveEntry, removeEntry, formatDictionaryError } from '../core/index.js';
import type { DictionaryFile } from '../types.js';

export const approveCommand = defineCommand({
  meta: {
    name: 'approve',
    description: 'Interactively approve or reject pending entries',
  },
  args: {
    dir: {
      type: 'string',
      description: 'Project directory (default: cwd)',
      default: '.',
    },
    all: {
      type: 'boolean',
      description: 'Approve all pending entries without prompting',
      default: false,
    },
  },
  run: async ({ args }): Promise<void> => {
    const dirPath = resolve(args.dir);
    const dictResult = readDictionaryFile(dirPath);
    if (dictResult.isErr()) {
      console.error('Dictionary not found. Run `voice-dict init` first.');
      process.exitCode = 1;
      return;
    }

    let dict: DictionaryFile = dictResult.value;
    const pending = getPendingEntries(dict);

    if (pending.length === 0) {
      console.log('No pending entries to review.');
      return;
    }

    if (args.all) {
      for (const entry of pending) {
        const result = approveEntry(dict, entry.term);
        if (result.isOk()) {
          dict = result.value;
        }
      }
      const writeResult = writeDictionaryFile(dirPath, dict);
      if (writeResult.isErr()) {
        console.error(`Failed to save: ${formatDictionaryError(writeResult.error)}`);
        process.exitCode = 1;
        return;
      }
      console.log(`Approved ${pending.length} entries.`);
      return;
    }

    console.log(`${pending.length} pending entries to review:\n`);

    let approvedCount = 0;
    let rejectedCount = 0;

    for (const entry of pending) {
      const answer = await confirm({
        message: `${entry.term} → "${entry.pronunciation}" [${entry.category}]?`,
        default: true,
      });

      if (answer) {
        const result = approveEntry(dict, entry.term);
        if (result.isOk()) {
          dict = result.value;
          approvedCount++;
        }
      } else {
        const result = removeEntry(dict, entry.term);
        if (result.isOk()) {
          dict = result.value;
          rejectedCount++;
        }
      }
    }

    const writeResult = writeDictionaryFile(dirPath, dict);
    if (writeResult.isErr()) {
      console.error(`Failed to save: ${formatDictionaryError(writeResult.error)}`);
      process.exitCode = 1;
      return;
    }

    console.log(`\nDone: ${approvedCount} approved, ${rejectedCount} rejected.`);
  },
});
