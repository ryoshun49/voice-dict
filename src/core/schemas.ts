import { z } from 'zod';

export const identifierCategorySchema = z.union([
  z.literal('function'),
  z.literal('type'),
  z.literal('variable'),
  z.literal('constant'),
  z.literal('component'),
  z.literal('other'),
]);

export const exportFormatSchema = z.union([
  z.literal('whisper'),
  z.literal('google'),
  z.literal('text'),
]);

export const dictionaryEntrySchema = z.object({
  term: z.string(),
  pronunciation: z.string(),
  category: identifierCategorySchema,
  source: z.union([z.literal('scan'), z.literal('manual')]),
  approved: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const dictionaryMetadataSchema = z.object({
  createdAt: z.string(),
  updatedAt: z.string(),
  projectName: z.string(),
});

export const dictionaryFileSchema = z.object({
  version: z.literal(1),
  entries: z.array(dictionaryEntrySchema),
  metadata: dictionaryMetadataSchema,
});

export const scanCandidateSchema = z.object({
  term: z.string(),
  pronunciation: z.string(),
  category: identifierCategorySchema,
  frequency: z.number(),
  files: z.array(z.string()),
});
