export const JS_KEYWORDS = [
  'map', 'filter', 'reduce', 'length', 'push', 'pop', 'shift', 'join',
  'slice', 'splice', 'sort', 'find', 'some', 'every', 'includes', 'indexOf',
  'forEach', 'keys', 'values', 'entries', 'toString', 'valueOf',
  'hasOwnProperty', 'constructor', 'prototype',
] as const;

export const BUILT_INS = [
  'console', 'window', 'document', 'process', 'global', 'globalThis',
  'module', 'exports', 'require', 'Buffer', 'Promise', 'Array', 'Object',
  'String', 'Number', 'Boolean', 'Date', 'Map', 'Set', 'RegExp', 'Error',
  'JSON', 'Math', 'Symbol', 'Proxy', 'Reflect', 'WeakMap', 'WeakSet',
  'parseInt', 'parseFloat', 'isNaN', 'isFinite', 'undefined', 'null',
  'NaN', 'Infinity',
] as const;

export const TS_UTILITY_TYPES = [
  'Partial', 'Required', 'Readonly', 'Record', 'Pick', 'Omit', 'Exclude',
  'Extract', 'NonNullable', 'Parameters', 'ReturnType', 'InstanceType',
  'Awaited',
] as const;

export const REACT_HOOKS = [
  'useState', 'useEffect', 'useRef', 'useCallback', 'useMemo',
  'useContext', 'useReducer', 'useLayoutEffect',
] as const;

export const COMMON_SHORT_NAMES = [
  'args', 'data', 'err', 'error', 'event', 'handler', 'index', 'item',
  'key', 'list', 'name', 'node', 'path', 'props', 'ref', 'result',
  'state', 'type', 'value', 'ctx', 'req', 'res', 'next', 'acc', 'cur',
  'prev', 'el', 'cb', 'opts', 'config', 'options',
] as const;

const excludeSet: ReadonlySet<string> = new Set<string>([
  ...JS_KEYWORDS,
  ...BUILT_INS,
  ...TS_UTILITY_TYPES,
  ...REACT_HOOKS,
  ...COMMON_SHORT_NAMES,
]);

export const shouldInclude = (name: string): boolean => {
  if (name.length <= 2) return false;
  if (excludeSet.has(name)) return false;
  return true;
};
