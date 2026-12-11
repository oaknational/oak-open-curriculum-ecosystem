/**
 * ESLint configuration for event-log-append.
 *
 * A versioned, idempotent append to an event log.
 */

import {
  configs,
  coreBoundaryRules,
  createImportResolverSettings,
  defineConfigArray,
  ignores as globalIgnores,
  testRules,
} from '@oaknational/eslint-plugin-standards';
import globals from 'globals';

import { fileURLToPath } from 'node:url';
import { dirname } from 'node:path';

const thisDir = dirname(fileURLToPath(import.meta.url));
const wsTsProject = fileURLToPath(new URL('./tsconfig.lint.json', import.meta.url));

const javaScriptRuleOverrides: Record<string, 'off'> = {};

for (const strictConfig of configs.strict) {
  for (const ruleName in strictConfig.rules ?? {}) {
    if (ruleName.startsWith('@typescript-eslint/')) {
      javaScriptRuleOverrides[ruleName] = 'off';
    }
  }
}

const config = defineConfigArray(
  {
    ignores: [...globalIgnores, 'dist/**', 'coverage/**', '*.log', '.turbo/**'],
  },
  configs.strict,
  {
    files: ['**/*.ts'],
    languageOptions: {
      globals: {
        ...globals.node,
        ...globals.es2021,
      },
      parserOptions: {
        projectService: false,
        project: wsTsProject,
        tsconfigRootDir: thisDir,
      },
    },
    settings: createImportResolverSettings({ project: wsTsProject }),
  },
  {
    files: ['src/**/*.ts'],
    rules: coreBoundaryRules,
  },
  {
    // The unit's zero-dependency boundary: product source imports only its
    // own source, by a ./ path. That refuses a package (an @oaknational/*
    // workspace included), a Node built-in and a ../ path (./../ is refused by
    // import-x/no-useless-path-segments). A type-only import
    // is refused here too; an import() type is refused by
    // consistent-type-imports, and a dynamic import by
    // @oaknational/no-dynamic-import. Test files import vitest and are
    // outside it.
    files: ['src/**/*.ts'],
    ignores: ['src/**/*.test.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: '^(?!\\./)',
              message:
                'event-log-append has zero runtime dependencies: its source imports only its own source, by a ./ path.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['**/*.test.ts', '**/*.spec.ts', '**/__tests__/**/*.ts'],
    rules: testRules,
  },
  {
    files: ['*.config.ts'],
    languageOptions: {
      parserOptions: {
        project: './tsconfig.json',
        tsconfigRootDir: thisDir,
      },
    },
    rules: {
      'import-x/no-relative-packages': 'off',
      'import-x/no-relative-parent-imports': 'off',
    },
  },
  {
    // Stryker's config must be `.mjs` (auto-discovery), so it belongs to no
    // tsconfig and typed linting cannot serve it: an untyped parse with the
    // typed rules off, as packages/core/type-helpers does.
    files: ['stryker.config.mjs'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        ...globals.node,
        ...globals.es2021,
      },
      parserOptions: {
        program: null,
        project: false,
        projectService: false,
      },
    },
    rules: {
      ...javaScriptRuleOverrides,
      'tsdoc/syntax': 'off',
    },
  },
);

export default config;
