import type { ExtractedIdentifier, ScanCandidate, IdentifierCategory } from '../types.js';

const groupByName = (
  identifiers: readonly ExtractedIdentifier[],
): ReadonlyMap<string, readonly ExtractedIdentifier[]> => {
  const groups = new Map<string, ExtractedIdentifier[]>();
  for (const id of identifiers) {
    const existing = groups.get(id.name);
    if (existing) {
      existing.push(id);
    } else {
      groups.set(id.name, [id]);
    }
  }
  return groups;
};

const determinePrimaryCategory = (identifiers: readonly ExtractedIdentifier[]): IdentifierCategory => {
  const categoryCounts = new Map<IdentifierCategory, number>();
  for (const id of identifiers) {
    categoryCounts.set(id.category, (categoryCounts.get(id.category) ?? 0) + 1);
  }

  let maxCount = 0;
  let maxCategory: IdentifierCategory = 'other';
  for (const [category, count] of categoryCounts) {
    if (count > maxCount) {
      maxCount = count;
      maxCategory = category;
    }
  }
  return maxCategory;
};

const uniqueFiles = (identifiers: readonly ExtractedIdentifier[]): string[] => {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const id of identifiers) {
    if (!seen.has(id.filePath)) {
      seen.add(id.filePath);
      result.push(id.filePath);
    }
  }
  return result;
};

const scoreCandidates = (
  identifiers: readonly ExtractedIdentifier[],
  generatePronunciation: (term: string) => string,
): readonly ScanCandidate[] => {
  const groups = groupByName(identifiers);
  const candidates: ScanCandidate[] = [];

  for (const [name, group] of groups) {
    candidates.push({
      term: name,
      pronunciation: generatePronunciation(name),
      category: determinePrimaryCategory(group),
      frequency: group.length,
      files: uniqueFiles(group),
    });
  }

  return candidates.sort((a, b) => b.frequency - a.frequency);
};

export { scoreCandidates, groupByName, determinePrimaryCategory };
