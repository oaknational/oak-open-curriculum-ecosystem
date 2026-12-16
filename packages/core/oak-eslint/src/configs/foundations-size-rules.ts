/**
 * How large and how tangled one file, function or expression of the Capability
 * Foundations may be. A value binds source files and test files alike, and
 * comments and blank lines count.
 */
import type { Linter } from 'eslint';

export const sizeRules = {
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
