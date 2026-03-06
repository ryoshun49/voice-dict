export {
  identifierCategorySchema,
  exportFormatSchema,
  dictionaryEntrySchema,
  dictionaryMetadataSchema,
  dictionaryFileSchema,
  scanCandidateSchema,
} from './schemas.js';

export {
  createEmptyDictionary,
  addEntry,
  removeEntry,
  getApprovedEntries,
  getPendingEntries,
  approveEntry,
  candidatesToEntries,
  mergeScanResults,
} from './dictionary.js';

export { generatePronunciation } from './pronunciation.js';

export {
  shouldInclude,
  JS_KEYWORDS,
  BUILT_INS,
  TS_UTILITY_TYPES,
  REACT_HOOKS,
  COMMON_SHORT_NAMES,
} from './filter.js';

export { formatDictionaryError } from './error-message.js';

export { extractIdentifiers } from './extractor.js';
export type { ExtractorError } from './extractor.js';

export { scoreCandidates } from './scorer.js';
