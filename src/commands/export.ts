import { defineCommand } from 'citty';
import { resolve } from 'node:path';
import { writeFileSync } from 'node:fs';
import { readDictionaryFile } from '../adapters/index.js';
import { getApprovedEntries } from '../core/index.js';
import { exportWhisper } from '../exporters/index.js';
import { exportGoogle } from '../exporters/index.js';
import { exportText } from '../exporters/index.js';
import type { ExportFormat } from '../types.js';

const EXPORTERS = {
  whisper: exportWhisper,
  google: exportGoogle,
  text: exportText,
} as const;

export const exportCommand = defineCommand({
  meta: {
    name: 'export',
    description: 'Export dictionary to various formats',
  },
  args: {
    format: {
      type: 'string',
      description: 'Export format: whisper, google, or text',
      required: true,
    },
    dir: {
      type: 'string',
      description: 'Project directory (default: cwd)',
      default: '.',
    },
    output: {
      type: 'string',
      description: 'Output file path (default: stdout)',
    },
  },
  run: ({ args }): void => {
    const dirPath = resolve(args.dir);
    const format = args.format as ExportFormat;

    const exporter = EXPORTERS[format];
    if (!exporter) {
      console.error(`Unsupported format: ${args.format}. Use: whisper, google, or text`);
      process.exitCode = 1;
      return;
    }

    const dictResult = readDictionaryFile(dirPath);
    if (dictResult.isErr()) {
      console.error('Dictionary not found. Run `voice-dict init` first.');
      process.exitCode = 1;
      return;
    }

    const entries = getApprovedEntries(dictResult.value);
    const result = exporter(entries);

    if (result.isErr()) {
      console.error(result.error.kind === 'no-entries'
        ? 'No approved entries to export. Run `voice-dict approve` first.'
        : `Export error: ${result.error.kind}`);
      process.exitCode = 1;
      return;
    }

    if (args.output) {
      writeFileSync(resolve(args.output), result.value, 'utf-8');
      console.log(`Exported to ${args.output}`);
    } else {
      console.log(result.value);
    }
  },
});
