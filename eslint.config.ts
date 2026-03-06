import eslint from '@eslint/js';
import tseslint from '@typescript-eslint/eslint-plugin';
import tsparser from '@typescript-eslint/parser';
import boundaries from 'eslint-plugin-boundaries';
import globals from 'globals';

// ============================================================
// 原文ルール:
// 1. enum は絶対に禁止
// 2. class は原則禁止（互換性のため使わざるを得ない場合を除く）
// 3. require および import() 原則禁止（テストのみ許容）
// 4. Zod の parse メソッド禁止（safeParse を使う）
// 5. throw 禁止
// 6. Promise を返すことを禁止（ResultAsync に寄せる）
// 7. import "hoge/sub" のようなサブパス import 禁止
// 8. eslint-plugin-boundaries で import 方向を強制
// 9. try/catch 禁止（腐敗防止層でのみ許可）
// 10. barrel export 厳守
// 11. index.ts に export を集約
// 12. index.ts は re-export 以外記述禁止
// ============================================================

const baseRestrictedSyntax = [
  // 1. enum は絶対に禁止
  {
    selector: 'TSEnumDeclaration',
    message: 'enum は禁止。as const オブジェクトまたはユニオン型を使用してください。',
  },
  // 2. class は原則禁止
  {
    selector: 'ClassDeclaration',
    message: 'class は原則禁止。互換性のため必要な場合のみ許容。',
  },
  {
    selector: 'ClassExpression',
    message: 'class は原則禁止。互換性のため必要な場合のみ許容。',
  },
  // 5. throw 禁止
  {
    selector: 'ThrowStatement',
    message: 'throw は禁止。Result型（neverthrow）でエラーを表現してください。',
  },
  // 9. try/catch 禁止
  {
    selector: 'TryStatement',
    message: 'try/catch は禁止。腐敗防止層でのみ許可。Result型で処理してください。',
  },
  // 4. Zod の parse 禁止（safeParse を使う）
  {
    selector: 'CallExpression[callee.property.name="parse"][callee.object.name=/^.*Schema$|^.*schema$/]',
    message: 'Zod の parse() は禁止。safeParse() を使用してください。',
  },
];

export default [
  eslint.configs.recommended,

  // ===========================================
  // メイン設定: 全 TS ファイル
  // ===========================================
  {
    files: ['**/*.ts', '**/*.tsx'],
    languageOptions: {
      parser: tsparser,
      parserOptions: {
        project: './tsconfig.json',
      },
      globals: {
        ...globals.node,
        // Node.js 18+ 組み込み fetch API の型
        RequestInit: 'readonly',
        Response: 'readonly',
        Headers: 'readonly',
        Request: 'readonly',
      },
    },
    plugins: {
      '@typescript-eslint': tseslint,
      boundaries,
    },
    settings: {
      // 8. eslint-plugin-boundaries 設定 (voice-dict 構造)
      'boundaries/elements': [
        { type: 'core', pattern: 'src/core/**' },
        { type: 'commands', pattern: 'src/commands/**' },
        { type: 'adapters', pattern: 'src/adapters/**' },
        { type: 'exporters', pattern: 'src/exporters/**' },
      ],
    },
    rules: {
      // 1, 2, 4, 5, 9 のルール
      'no-restricted-syntax': ['error', ...baseRestrictedSyntax],

      // 3. require 禁止
      '@typescript-eslint/no-require-imports': 'error',

      // 6. Promise を直接返すことを禁止
      '@typescript-eslint/promise-function-async': 'off', // ResultAsync と競合するためオフ

      // 7. サブパス import 禁止
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['*/*', '!./*', '!../*', '!@/*', '!@*/*'],
              message: 'サブパス import は禁止。index.ts 経由でインポートしてください。',
            },
          ],
        },
      ],

      // 8. boundaries ルール (voice-dict: core → adapters/exporters → commands)
      'boundaries/element-types': [
        'error',
        {
          default: 'disallow',
          rules: [
            // core は他に依存しない
            { from: 'core', allow: ['core'] },
            // adapters は core に依存可（腐敗防止層）
            { from: 'adapters', allow: ['adapters', 'core'] },
            // exporters は core に依存可
            { from: 'exporters', allow: ['exporters', 'core'] },
            // commands は全レイヤーに依存可
            { from: 'commands', allow: ['commands', 'core', 'adapters', 'exporters'] },
          ],
        },
      ],

      // 基本 TypeScript ルール
      'no-unused-vars': 'off', // @typescript-eslint版を使用
      '@typescript-eslint/explicit-function-return-type': 'warn',
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    },
  },

  // ===========================================
  // 3. テストファイル: require/import() のみ許容
  // ===========================================
  {
    files: ['**/*.test.ts', '**/*.spec.ts', '**/__tests__/**/*.ts'],
    rules: {
      // require/動的import は許容
      '@typescript-eslint/no-require-imports': 'off',
      // 他のルール（enum, class, throw, try/catch, Zod parse）は維持
      'no-restricted-syntax': [
        'error',
        // enum は絶対禁止（テストでも）
        {
          selector: 'TSEnumDeclaration',
          message: 'enum は禁止。as const オブジェクトまたはユニオン型を使用してください。',
        },
        // class は原則禁止（テストでも）
        {
          selector: 'ClassDeclaration',
          message: 'class は原則禁止。互換性のため必要な場合のみ許容。',
        },
        {
          selector: 'ClassExpression',
          message: 'class は原則禁止。互換性のため必要な場合のみ許容。',
        },
        // throw は禁止（テストでも）
        {
          selector: 'ThrowStatement',
          message: 'throw は禁止。Result型（neverthrow）でエラーを表現してください。',
        },
        // try/catch は禁止（テストでも）
        {
          selector: 'TryStatement',
          message: 'try/catch は禁止。Result型で処理してください。',
        },
        // Zod parse は禁止（テストでも）
        {
          selector: 'CallExpression[callee.property.name="parse"][callee.object.name=/^.*Schema$|^.*schema$/]',
          message: 'Zod の parse() は禁止。safeParse() を使用してください。',
        },
      ],
    },
  },

  // ===========================================
  // 9. 腐敗防止層: try/catch のみ許可
  // ===========================================
  {
    files: ['**/adapters/**/*.ts', '**/infrastructure/**/*.ts'],
    rules: {
      'no-restricted-syntax': [
        'error',
        // enum は絶対禁止
        {
          selector: 'TSEnumDeclaration',
          message: 'enum は禁止。',
        },
        // class は原則禁止
        {
          selector: 'ClassDeclaration',
          message: 'class は原則禁止。',
        },
        {
          selector: 'ClassExpression',
          message: 'class は原則禁止。',
        },
        // throw は禁止
        {
          selector: 'ThrowStatement',
          message: 'throw は禁止。Result型でエラーを返してください。',
        },
        // Zod parse は禁止 (JSON.parse は許可)
        {
          selector: 'CallExpression[callee.property.name="parse"][callee.object.name=/^.*Schema$|^.*schema$/]',
          message: 'Zod の parse() は禁止。safeParse() を使用してください。',
        },
        // ※ TryStatement は除外（try/catch 許可）
      ],
    },
  },

  // ===========================================
  // 10, 11, 12. index.ts は re-export のみ
  // ===========================================
  {
    files: ['**/index.ts'],
    rules: {
      'no-restricted-syntax': [
        'error',
        // 関数宣言禁止
        {
          selector: 'FunctionDeclaration',
          message: 'index.ts は re-export 以外の記述禁止。',
        },
        // 変数宣言禁止
        {
          selector: 'VariableDeclaration',
          message: 'index.ts は re-export 以外の記述禁止。',
        },
        // class 宣言禁止
        {
          selector: 'ClassDeclaration',
          message: 'index.ts は re-export 以外の記述禁止。',
        },
        // interface 宣言禁止（型は re-export する）
        {
          selector: 'TSInterfaceDeclaration',
          message: 'index.ts は re-export 以外の記述禁止。型は別ファイルで定義して re-export してください。',
        },
        // type alias 宣言禁止
        {
          selector: 'TSTypeAliasDeclaration',
          message: 'index.ts は re-export 以外の記述禁止。型は別ファイルで定義して re-export してください。',
        },
        // enum 禁止（そもそも全面禁止だが念のため）
        {
          selector: 'TSEnumDeclaration',
          message: 'index.ts は re-export 以外の記述禁止。そして enum は全面禁止。',
        },
      ],
    },
  },

  // ===========================================
  // 除外設定
  // ===========================================
  {
    ignores: ['node_modules/', 'dist/', 'build/'],
  },
];
