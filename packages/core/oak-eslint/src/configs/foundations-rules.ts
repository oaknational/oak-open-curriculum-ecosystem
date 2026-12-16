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

import { foundationsLinkProcessor } from '../processors/foundations-link.js';
import { testRules } from '../test-rules.js';
import { clarityRules } from './foundations-clarity-rules.js';
import { sizeRules } from './foundations-size-rules.js';
import { strict } from './strict.js';

const TEST_FILES = ['**/*.test.ts'];

/** No comment quiets the compiler, with a description or without one. */
const NO_COMPILER_COMMENTS = {
  '@typescript-eslint/ban-ts-comment': [
    'error',
    { 'ts-expect-error': true, 'ts-ignore': true, 'ts-nocheck': true, 'ts-check': false },
  ],
} as const satisfies Linter.RulesRecord;

/** What a test may not touch, from the shared test rules; none of their relaxations. */
const TEST_REFUSALS = {
  'no-restricted-syntax': testRules['no-restricted-syntax'],
  'no-restricted-properties': testRules['no-restricted-properties'],
  'no-restricted-imports': testRules['no-restricted-imports'],
} as const;

/**
 * Every rule a workspace of the Capability Foundations is linted by, composed
 * over {@link strict}. Inline configuration is off, so no comment in a file
 * changes a rule, and every report ends with the section of the foundations'
 * README that says how it is mended.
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
      processor: foundationsLinkProcessor,
      rules: { ...sizeRules, ...clarityRules, ...NO_COMPILER_COMMENTS },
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
