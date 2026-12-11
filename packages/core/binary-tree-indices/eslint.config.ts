/**
 * ESLint configuration for binary-tree-indices
 *
 * Exact parent and child index relations of a binary tree held in an array.
 */

import {
  configs,
  coreBoundaryRules,
  createImportResolverSettings,
  defineConfigArray,
  ignores as globalIgnores,
  testRules,
} from '@oaknational/eslint-plugin-standards';
import type { Linter } from 'eslint';
import globals from 'globals';

import { fileURLToPath } from 'node:url';
import { dirname } from 'node:path';

/**
 * The import boundary of BinaryTreeIndices, applied to its production
 * source (`src/`, test files excepted).
 *
 * @remarks
 * The unit is a Primitive with no runtime dependencies: its source may
 * import only from its own directory, by a `./` path. A package specifier
 * (`@oaknational/result`, `node:fs`, any npm package) or a path with a `..`
 * segment is an error. A dynamic `import()` is outside this rule entry; the
 * repository's `@oaknational/no-dynamic-import` rule, on in the same config,
 * refuses every one. The repository's `coreBoundaryRules` forbid imports
 * from libraries, SDKs, apps and tooling, but not from other core packages,
 * so this narrower rule is the one that keeps the unit independent. That it
 * refuses a forbidden import was shown once by a negative control, recorded
 * in `EVIDENCE.md`; the gate's lint run enforces it from then on.
 */
const primitiveImportRules = {
  'no-restricted-imports': [
    'error',
    {
      patterns: [
        {
          // Anything that does not start with './', and any '..' segment.
          regex: '^(?!\\./)|/\\.\\.(?:/|$)',
          message:
            'BinaryTreeIndices is a Primitive with no runtime dependencies: its source imports only from its own directory, by a ./ path.',
        },
      ],
    },
  ],
} satisfies Linter.RulesRecord;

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
    files: ['src/**/*.ts'],
    ignores: ['src/**/*.test.ts'],
    rules: primitiveImportRules,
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
    // Stryker's config must be `.mjs` (auto-discovery — see its docstring),
    // so it belongs to no tsconfig and typed linting cannot serve it.
    // Untyped parse with the typed rules off, per the build-metadata
    // precedent for plain-JS files; every non-TS rule still applies.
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
      // JSDoc `@type {import(...)}` is the typing mechanism for a plain-JS
      // config; TSDoc grammar defines no typing tags, so its syntax rule
      // cannot apply to this file.
      'tsdoc/syntax': 'off',
    },
  },
);

export default config;
