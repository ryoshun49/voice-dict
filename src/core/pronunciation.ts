const splitByDelimiters = (term: string): readonly string[] =>
  term.split(/[_-]+/).filter((s) => s.length > 0);

const splitCamelCase = (part: string): readonly string[] => {
  // 1. Split between consecutive uppercase and uppercase followed by lowercase: "XMLHttp" → "XML", "Http"
  const step1 = part.replace(/([A-Z]+)([A-Z][a-z])/g, '$1\0$2');
  // 2. Split between lowercase/digit and uppercase: "getUser" → "get", "User"
  const step2 = step1.replace(/([a-z0-9])([A-Z])/g, '$1\0$2');
  return step2.split('\0').filter((s) => s.length > 0);
};

export const generatePronunciation = (term: string): string =>
  splitByDelimiters(term)
    .flatMap(splitCamelCase)
    .map((s) => s.toLowerCase())
    .join(' ');
