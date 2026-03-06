import { describe, it, expect } from 'vitest';
import { extractIdentifiers, getCategory } from './extractor.js';
import type { TreeSitterNode } from '../adapters/tree-sitter-loader.js';

const makeNode = (
  type: string,
  text: string,
  children: TreeSitterNode[] = [],
  fields: Record<string, TreeSitterNode | null> = {},
): TreeSitterNode => ({
  type,
  text,
  childCount: children.length,
  children,
  namedChildren: children,
  childForFieldName: (name: string) => fields[name] ?? null,
});

const makeNameNode = (name: string): TreeSitterNode =>
  makeNode('identifier', name);

describe('getCategory', () => {
  it('returns function for function_declaration', () => {
    expect(getCategory('function_declaration', 'fetchData')).toBe('function');
  });

  it('returns type for type_alias_declaration', () => {
    expect(getCategory('type_alias_declaration', 'UserProfile')).toBe('type');
  });

  it('returns type for interface_declaration', () => {
    expect(getCategory('interface_declaration', 'ApiResponse')).toBe('type');
  });

  it('returns variable for lexical_declaration', () => {
    expect(getCategory('lexical_declaration', 'count')).toBe('variable');
  });

  it('returns component for PascalCase with component suffix', () => {
    expect(getCategory('unknown', 'AuthProvider')).toBe('component');
  });

  it('returns type for PascalCase without component suffix', () => {
    expect(getCategory('unknown', 'UserProfile')).toBe('type');
  });

  it('returns constant for SCREAMING_SNAKE names', () => {
    expect(getCategory('unknown', 'API_BASE_URL')).toBe('constant');
  });

  it('returns variable for unrecognized patterns', () => {
    expect(getCategory('unknown', 'something')).toBe('variable');
  });
});

describe('extractIdentifiers', () => {
  it('extracts function declarations', () => {
    const nameNode = makeNameNode('getUserById');
    const funcNode = makeNode('function_declaration', 'function getUserById() {}', [], {
      name: nameNode,
    });
    const root = makeNode('program', '', [funcNode]);

    const result = extractIdentifiers(root, 'src/user.ts');
    expect(result.isOk()).toBe(true);
    const ids = result._unsafeUnwrap();
    expect(ids).toHaveLength(1);
    expect(ids[0]?.name).toBe('getUserById');
    expect(ids[0]?.category).toBe('function');
  });

  it('extracts type alias declarations', () => {
    const nameNode = makeNameNode('UserProfile');
    const typeNode = makeNode('type_alias_declaration', 'type UserProfile = {}', [], {
      name: nameNode,
    });
    const root = makeNode('program', '', [typeNode]);

    const result = extractIdentifiers(root, 'src/types.ts');
    expect(result.isOk()).toBe(true);
    const ids = result._unsafeUnwrap();
    expect(ids).toHaveLength(1);
    expect(ids[0]?.name).toBe('UserProfile');
    expect(ids[0]?.category).toBe('type');
  });

  it('extracts const arrow function as function category', () => {
    const nameNode = makeNameNode('fetchData');
    const arrowNode = makeNode('arrow_function', '() => {}');
    const declaratorNode = makeNode('variable_declarator', 'fetchData = () => {}', [arrowNode], {
      name: nameNode,
      value: arrowNode,
    });
    const lexicalNode = makeNode('lexical_declaration', 'const fetchData = () => {}', [declaratorNode]);
    const root = makeNode('program', '', [lexicalNode]);

    const result = extractIdentifiers(root, 'src/api.ts');
    expect(result.isOk()).toBe(true);
    const ids = result._unsafeUnwrap();
    expect(ids).toHaveLength(1);
    expect(ids[0]?.name).toBe('fetchData');
    expect(ids[0]?.category).toBe('function');
  });

  it('extracts exported declarations', () => {
    const nameNode = makeNameNode('ApiResponse');
    const typeNode = makeNode('type_alias_declaration', 'type ApiResponse = {}', [], {
      name: nameNode,
    });
    const exportNode = makeNode('export_statement', 'export type ApiResponse = {}', [typeNode]);
    const root = makeNode('program', '', [exportNode]);

    const result = extractIdentifiers(root, 'src/types.ts');
    expect(result.isOk()).toBe(true);
    const ids = result._unsafeUnwrap();
    expect(ids).toHaveLength(1);
    expect(ids[0]?.name).toBe('ApiResponse');
  });

  it('returns empty array for nodes with no identifiers', () => {
    const root = makeNode('program', '', []);

    const result = extractIdentifiers(root, 'src/empty.ts');
    expect(result.isOk()).toBe(true);
    expect(result._unsafeUnwrap()).toHaveLength(0);
  });
});
