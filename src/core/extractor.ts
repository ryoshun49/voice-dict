import { Result, ok } from 'neverthrow';
import type { TreeSitterNode } from '../adapters/tree-sitter-loader.js';
import type { ExtractedIdentifier, IdentifierCategory } from '../types.js';

type ExtractorError = {
  readonly kind: 'extractor-error';
  readonly message: string;
};

const DECLARATION_NODE_TYPES = {
  function_declaration: 'function',
  arrow_function: 'function',
  method_definition: 'function',
  type_alias_declaration: 'type',
  interface_declaration: 'type',
  enum_declaration: 'type',
  lexical_declaration: 'variable',
  variable_declarator: 'variable',
} as const;

const inferCategoryFromName = (name: string): IdentifierCategory => {
  if (/^[A-Z][a-z]/.test(name) && /Component|Provider|Context|Layout|Page|View|Screen/.test(name)) return 'component';
  if (/^[A-Z][a-z]/.test(name)) return 'type';
  if (/^[A-Z_]+$/.test(name) && name.length > 2) return 'constant';
  return 'variable';
};

const getCategory = (nodeType: string, name: string): IdentifierCategory => {
  const mapped = DECLARATION_NODE_TYPES[nodeType as keyof typeof DECLARATION_NODE_TYPES];
  if (mapped && mapped !== 'variable') return mapped;
  return inferCategoryFromName(name);
};

const extractNameFromNode = (node: TreeSitterNode): string | undefined => {
  const nameNode = node.childForFieldName('name');
  if (nameNode) return nameNode.text;

  if (node.type === 'variable_declarator') {
    const idNode = node.childForFieldName('name');
    if (idNode) return idNode.text;
  }

  return undefined;
};

const collectIdentifiers = (
  node: TreeSitterNode,
  filePath: string,
  results: ExtractedIdentifier[],
): void => {
  const nodeType = node.type;

  if (nodeType === 'function_declaration' || nodeType === 'method_definition') {
    const name = extractNameFromNode(node);
    if (name) {
      results.push({ name, category: getCategory(nodeType, name), filePath });
    }
  }

  if (nodeType === 'type_alias_declaration' || nodeType === 'interface_declaration') {
    const name = extractNameFromNode(node);
    if (name) {
      results.push({ name, category: 'type', filePath });
    }
  }

  if (nodeType === 'lexical_declaration') {
    for (const child of node.namedChildren) {
      if (child.type === 'variable_declarator') {
        const name = extractNameFromNode(child);
        if (name) {
          const valueNode = child.childForFieldName('value');
          const isFunction = valueNode &&
            (valueNode.type === 'arrow_function' || valueNode.type === 'function_expression');
          const category = isFunction ? 'function' : getCategory('lexical_declaration', name);
          results.push({ name, category, filePath });
        }
      }
    }
  }

  if (nodeType === 'export_statement') {
    for (const child of node.namedChildren) {
      collectIdentifiers(child, filePath, results);
    }
    return;
  }

  for (const child of node.children) {
    if (child.type !== 'statement_block' &&
        child.type !== 'object' &&
        child.type !== 'object_type') {
      collectIdentifiers(child, filePath, results);
    }
  }
};

const extractIdentifiers = (
  rootNode: TreeSitterNode,
  filePath: string,
): Result<readonly ExtractedIdentifier[], ExtractorError> => {
  const results: ExtractedIdentifier[] = [];
  collectIdentifiers(rootNode, filePath, results);
  return ok(results);
};

export { extractIdentifiers, getCategory };
export type { ExtractorError };
