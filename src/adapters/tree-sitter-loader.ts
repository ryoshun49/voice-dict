import { createRequire } from 'node:module';
import { Result, ok, err } from 'neverthrow';

type TreeSitterParser = {
  readonly setLanguage: (lang: unknown) => void;
  readonly parse: (source: string) => TreeSitterTree;
};

type TreeSitterTree = {
  readonly rootNode: TreeSitterNode;
};

type TreeSitterNode = {
  readonly type: string;
  readonly text: string;
  readonly childCount: number;
  readonly children: readonly TreeSitterNode[];
  readonly namedChildren: readonly TreeSitterNode[];
  readonly childForFieldName: (name: string) => TreeSitterNode | null;
};

type SupportedLanguage = 'typescript' | 'tsx' | 'javascript';

type LoaderError = {
  readonly kind: 'loader-error';
  readonly message: string;
};

const esmRequire = createRequire(import.meta.url);

const loadParser = (language: SupportedLanguage): Result<TreeSitterParser, LoaderError> => {
  try {
    const Parser = esmRequire('tree-sitter') as { new (): TreeSitterParser };
    const parser = new Parser();

    const lang = language === 'javascript'
      ? esmRequire('tree-sitter-javascript') as unknown
      : language === 'tsx'
        ? (esmRequire('tree-sitter-typescript') as { readonly tsx: unknown }).tsx
        : (esmRequire('tree-sitter-typescript') as { readonly typescript: unknown }).typescript;

    parser.setLanguage(lang);
    return ok(parser);
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    return err({ kind: 'loader-error' as const, message });
  }
};

const detectLanguage = (filePath: string): SupportedLanguage | undefined => {
  if (filePath.endsWith('.tsx')) return 'tsx';
  if (filePath.endsWith('.ts')) return 'typescript';
  if (filePath.endsWith('.js') || filePath.endsWith('.jsx') || filePath.endsWith('.mjs') || filePath.endsWith('.cjs')) return 'javascript';
  return undefined;
};

export { loadParser, detectLanguage };
export type { TreeSitterParser, TreeSitterTree, TreeSitterNode, SupportedLanguage, LoaderError };
