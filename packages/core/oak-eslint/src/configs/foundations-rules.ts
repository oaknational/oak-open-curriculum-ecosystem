/**
 * The rule blocks of the lint configuration of the Capability Foundations.
 *
 * @remarks
 * This module imports neither `shared.ts`, which reads the working directory
 * when it loads, nor a Node built-in, so a test can lint text in memory under
 * the blocks. `foundations.ts` adds what reads a workspace's own files.
 */
import type { TSESLint } from '@typescript-eslint/utils';
import type { Linter } from 'eslint';

import { testRules } from '../test-rules.js';
import { clarityRules } from './foundations-clarity-rules.js';
import { strict, STRICT_RESTRICTED_PROPERTIES } from './strict.js';

const TEST_FILES = ['**/*.test.ts'];

/**
 * How large and how tangled one file, function or expression may be. A value
 * binds source files and test files alike, and comments and blank lines count.
 */
const SIZE_RULES = {
  complexity: ['error', { max: 4 }],
  'max-depth': ['error', 2],
  'max-statements': ['error', 10],
  'max-lines-per-function': ['error', { max: 25, skipComments: false, skipBlankLines: false }],
  'max-lines': ['error', { max: 100, skipComments: false, skipBlankLines: false }],
  'sonarjs/cognitive-complexity': ['error', 6],
  'sonarjs/no-nested-functions': ['error', { threshold: 2 }],
  '@typescript-eslint/max-params': ['error', { max: 3 }],
  'sonarjs/expression-complexity': ['error', { max: 3 }],
} as const satisfies Linter.RulesRecord;

/** No comment quiets the compiler, with a description or without one. */
const NO_COMPILER_COMMENTS = {
  '@typescript-eslint/ban-ts-comment': [
    'error',
    { 'ts-expect-error': true, 'ts-ignore': true, 'ts-nocheck': true, 'ts-check': false },
  ],
} as const satisfies Linter.RulesRecord;

/**
 * What a test may not touch, from the shared test rules; none of their
 * relaxations. A later entry of a rule replaces an earlier one, so the members
 * {@link strict} refuses are stated again.
 */
const TEST_REFUSALS = {
  'no-restricted-syntax': testRules['no-restricted-syntax'],
  'no-restricted-properties': [
    ...testRules['no-restricted-properties'],
    ...STRICT_RESTRICTED_PROPERTIES,
  ],
  'no-restricted-imports': testRules['no-restricted-imports'],
} satisfies Linter.RulesRecord;

/**
 * Every rule a workspace of the Capability Foundations is linted by, composed
 * over {@link strict}. Inline configuration is off, so no comment in a file
 * changes a rule.
 *
 * @returns The blocks in order; a later entry of a rule replaces an earlier one.
 */
export function foundationsRuleBlocks(): TSESLint.FlatConfig.ConfigArray {
  return [
    {
      ignores: ['dist/', 'coverage/', 'reports/', '.turbo/', '.stryker-tmp/', 'node_modules/'],
    },
    ...strict,
    { files: TEST_FILES, rules: TEST_REFUSALS },
    {
      linterOptions: { noInlineConfig: true },
      rules: { ...SIZE_RULES, ...clarityRules, ...NO_COMPILER_COMMENTS },
    },
    {
      ignores: TEST_FILES,
      rules: {
        '@typescript-eslint/no-magic-numbers': [
          'error',
          {
            ignore: [-1, 0, 1],
            ignoreEnums: true,
            ignoreReadonlyClassProperties: true,
            ignoreTypeIndexes: true,
          },
        ],
      },
    },
  ];
}
