import type { DictionaryError } from '../types.js';

const formatDictionaryError = (error: DictionaryError): string => {
  switch (error.kind) {
    case 'file-not-found': return `File not found: ${error.path}`;
    case 'parse-error': return `Parse error: ${error.message}`;
    case 'write-error': return `Write error: ${error.message}`;
    case 'already-exists': return `Already exists: ${error.term}`;
    case 'not-found': return `Not found: ${error.term}`;
  }
};

export { formatDictionaryError };
