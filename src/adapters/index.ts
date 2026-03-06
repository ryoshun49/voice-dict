export {
  readDictionaryFile,
  writeDictionaryFile,
  dictionaryExists,
  readSourceFile,
} from './file-system.js';

export { loadParser, detectLanguage } from './tree-sitter-loader.js';
export type { TreeSitterParser, TreeSitterNode, SupportedLanguage, LoaderError } from './tree-sitter-loader.js';
