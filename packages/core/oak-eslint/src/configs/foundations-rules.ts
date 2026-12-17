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
import type { FoundationsFolder } from './foundations-folder.js';
import { importForms } from './foundations-import-forms.js';
import { hostReadRules } from './foundations-reads.js';
import { sizeRules } from './foundations-size-rules.js';
import { strict, STRICT_RESTRICTED_PROPERTIES } from './strict.js';

const TEST_FILES = ['**/*.test.ts'];

/** The files at a package's root, which configure its tools: it holds no source there. */
const ROOT_FILES = ['*'];

const INTERFACE_NAMES = 10;

/**
 * Holds an import, of a type or of a value, to what the package's own manifest
 * lists as a dependency, and for development where that is admitted.
 */
function listedPackages(devDependencies: boolean): Linter.RuleEntry {
  return [
    'error',
    {
      devDependencies,
      optionalDependencies: false,
      peerDependencies: false,
      includeTypes: true,
    },
  ];
}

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
} satisfies Linter.RulesRecord;

/**
 * Below the top layer, the constructs of one list. Four rules of the shared
 * configuration ask for another construct where the list has a lawful one (`??`,
 * `?.`, `for…of` and `.at(`), and their fix would write it, so they are off there.
 */
const STRICT_SUBSET = {
  '@oaknational/foundations-strict-subset': 'error',
  '@typescript-eslint/prefer-for-of': 'off',
  '@typescript-eslint/prefer-nullish-coalescing': 'off',
  '@typescript-eslint/prefer-optional-chain': 'off',
  'unicorn/prefer-at': 'off',
} as const satisfies Linter.RulesRecord;

export interface FoundationsRuleBlocksInput {
  readonly folder: FoundationsFolder;
  /** The names of Node's own modules, without their prefix. */
  readonly builtinModules: readonly string[];
}

/**
 * Every rule a workspace of the Capability Foundations is linted by, composed
 * over {@link strict}. Inline configuration is off, so no comment in a file
 * changes a rule, and every report ends with the section of the foundations'
 * README that says how it is mended.
 *
 * @returns The blocks in order; a later entry of a rule replaces an earlier one.
 */
export function foundationsRuleBlocks(
  input: FoundationsRuleBlocksInput,
): TSESLint.FlatConfig.ConfigArray {
  const imports = importForms(input.folder, input.builtinModules);
  const { kind } = input.folder;
  const hostReads = kind === 'proofs' ? {} : hostReadRules;

  return [
    {
      ignores: ['dist/', 'coverage/', 'reports/', '.turbo/', '.stryker-tmp/', 'node_modules/'],
    },
    ...strict,
    {
      files: TEST_FILES,
      rules: { ...TEST_REFUSALS, 'no-restricted-imports': ['error', imports.test] },
    },
    {
      linterOptions: { noInlineConfig: true },
      processor: foundationsLinkProcessor,
      rules: {
        ...sizeRules,
        ...clarityRules,
        ...NO_COMPILER_COMMENTS,
        'import-x/no-extraneous-dependencies': listedPackages(true),
        '@oaknational/foundations-no-async': kind === 'proofs' ? 'off' : 'error',
        '@oaknational/foundations-no-accessor': kind === 'layer' ? 'error' : 'off',
      },
    },
    {
      files: ['**/index.ts'],
      rules: { '@oaknational/foundations-interface-names': ['error', { limit: INTERFACE_NAMES }] },
    },
    {
      ignores: TEST_FILES,
      rules: {
        'no-restricted-imports': ['error', imports.configuration],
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
    {
      ignores: [...TEST_FILES, ...ROOT_FILES],
      rules: {
        'no-restricted-imports': ['error', imports.source],
        // No source imports the two packages that are no layer, so a tool is theirs to use.
        'import-x/no-extraneous-dependencies': listedPackages(kind !== 'layer'),
        ...hostReads,
        ...(kind === 'layer' && !input.folder.isTop ? STRICT_SUBSET : {}),
      },
    },
  ];
}
