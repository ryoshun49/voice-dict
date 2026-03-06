#!/usr/bin/env node
import { defineCommand, runMain } from 'citty';
import {
  initCommand,
  scanCommand,
  approveCommand,
  listCommand,
  exportCommand,
  removeCommand,
} from './commands/index.js';

const main = defineCommand({
  meta: {
    name: 'voice-dict',
    version: '0.1.0',
    description: 'Voice input dictionary generator for code identifiers',
  },
  subCommands: {
    init: initCommand,
    scan: scanCommand,
    approve: approveCommand,
    list: listCommand,
    export: exportCommand,
    remove: removeCommand,
  },
});

runMain(main);
