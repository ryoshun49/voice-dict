import { defineCommand } from 'citty';
import { resolve } from 'node:path';
import { readDictionaryFile } from '../adapters/index.js';
import { getApprovedEntries, getPendingEntries } from '../core/index.js';

export const listCommand = defineCommand({
  meta: {
    name: 'list',
    description: 'List registered dictionary entries',
  },
  args: {
    dir: {
      type: 'string',
      description: 'Project directory (default: cwd)',
      default: '.',
    },
    pending: {
      type: 'boolean',
      description: 'Show only pending (unapproved) entries',
      default: false,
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

    const dict = dictResult.value;
    const entries = args.pending ? getPendingEntries(dict) : getApprovedEntries(dict);
    const label = args.pending ? 'pending' : 'approved';

    if (entries.length === 0) {
      console.log(`No ${label} entries.`);
      return;
    }

    console.log(`${entries.length} ${label} entries:\n`);
    for (const entry of entries) {
      console.log(`  ${entry.term} → "${entry.pronunciation}" [${entry.category}]`);
    }
  },
});
