import type { z } from 'zod';
import type {
  dictionaryEntrySchema,
  dictionaryFileSchema,
  scanCandidateSchema,
  identifierCategorySchema,
  exportFormatSchema,
} from './core/schemas.js';

export type IdentifierCategory = z.infer<typeof identifierCategorySchema>;

export type ExportFormat = z.infer<typeof exportFormatSchema>;

export type DictionaryEntry = z.infer<typeof dictionaryEntrySchema>;

export type DictionaryFile = z.infer<typeof dictionaryFileSchema>;

export type ScanCandidate = z.infer<typeof scanCandidateSchema>;

export type ExtractedIdentifier = {
  readonly name: string;
  readonly category: IdentifierCategory;
  readonly filePath: string;
};

export type DictionaryError =
  | { readonly kind: 'file-not-found'; readonly path: string }
  | { readonly kind: 'parse-error'; readonly message: string }
  | { readonly kind: 'write-error'; readonly message: string }
  | { readonly kind: 'already-exists'; readonly term: string }
  | { readonly kind: 'not-found'; readonly term: string };

export type ScanError =
  | { readonly kind: 'no-files'; readonly pattern: string }
  | { readonly kind: 'parse-error'; readonly filePath: string; readonly message: string };

export type ExportError =
  | { readonly kind: 'no-entries' }
  | { readonly kind: 'unsupported-format'; readonly format: string };
