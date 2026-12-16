/**
 * The rules of clarity for the workspaces of the Capability Foundations: how
 * a name is written, how many ways there are to say one thing, and how far
 * control flow nests. The last four read types.
 *
 * @remarks
 * `recommended` already sets six rules of the same kind
 * (`sonarjs/no-nested-conditional`, `sonarjs/no-nested-template-literals`,
 * `sonarjs/no-identical-functions`, `sonarjs/regex-complexity`,
 * `no-unneeded-ternary` and `unicorn/consistent-function-scoping`), so they
 * are not restated here.
 */
import type { Linter } from 'eslint';

/** No name opens or closes with an underscore. */
const NO_UNDERSCORES = {
  leadingUnderscore: 'forbid',
  trailingUnderscore: 'forbid',
} as const;

const NAMING_SELECTORS = [
  { selector: 'default', format: ['camelCase'], ...NO_UNDERSCORES },
  { selector: 'variable', format: ['camelCase'], ...NO_UNDERSCORES },
  {
    selector: 'variable',
    modifiers: ['const'],
    format: ['camelCase', 'UPPER_CASE'],
    ...NO_UNDERSCORES,
  },
  { selector: 'parameter', format: ['camelCase', 'PascalCase'], ...NO_UNDERSCORES },
  { selector: 'typeLike', format: ['PascalCase'], ...NO_UNDERSCORES },
  { selector: 'import', format: ['camelCase', 'PascalCase'], ...NO_UNDERSCORES },
] as const;

export const clarityRules = {
  // Nesting and branching
  'max-nested-callbacks': ['error', 2],
  'no-nested-ternary': 'error',
  'sonarjs/nested-control-flow': ['error', { maximumNestingLevel: 2 }],
  'sonarjs/elseif-without-else': 'error',
  'no-else-return': 'error',
  'no-lonely-if': 'error',
  'unicorn/no-negated-condition': 'error',
  'default-case-last': 'error',
  'unicorn/switch-case-braces': 'error',
  // Types and contracts
  'sonarjs/max-union-size': 'error',
  '@typescript-eslint/explicit-function-return-type': 'error',
  '@typescript-eslint/explicit-member-accessibility': ['error', { accessibility: 'no-public' }],
  '@typescript-eslint/method-signature-style': ['error', 'property'],
  // Names
  '@typescript-eslint/naming-convention': ['error', ...NAMING_SELECTORS],
  '@typescript-eslint/no-shadow': 'error',
  'id-length': ['error', { min: 2 }],
  'unicorn/filename-case': ['error', { case: 'kebabCase' }],
  // One way to say a thing
  'func-style': ['error', 'declaration'],
  'no-implicit-coercion': 'error',
  'no-param-reassign': 'error',
  'prefer-template': 'error',
  'sonarjs/no-duplicate-string': 'error',
  'sonarjs/prefer-immediate-return': 'error',
  'unicorn/explicit-length-check': 'error',
  'unicorn/no-array-callback-reference': 'error',
  'unicorn/no-static-only-class': 'error',
  'unicorn/no-unreadable-array-destructuring': 'error',
  'unicorn/no-unreadable-iife': 'error',
  // What the types say
  '@typescript-eslint/no-unnecessary-condition': 'error',
  '@typescript-eslint/prefer-readonly': 'error',
  '@typescript-eslint/strict-boolean-expressions': 'error',
  '@typescript-eslint/switch-exhaustiveness-check': 'error',
} as const satisfies Linter.RulesRecord;
