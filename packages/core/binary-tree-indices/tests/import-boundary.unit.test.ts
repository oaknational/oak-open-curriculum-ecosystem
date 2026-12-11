/**
 * Lawful and forbidden cases for the unit's import boundary, run through
 * ESLint's in-memory `Linter` with the exact rule entry that
 * `eslint.config.ts` applies to `src/`. No file is read or written.
 */
import { Linter } from 'eslint';
import { parser } from 'typescript-eslint';
import { describe, expect, it } from 'vitest';

import { primitiveImportRules } from '../import-boundary.js';

const linter = new Linter({ configType: 'flat' });

function ruleIdsFor(source: string): (string | null)[] {
  return linter
    .verify(
      source,
      [{ files: ['**/*.ts'], languageOptions: { parser }, rules: primitiveImportRules }],
      {
        filename: 'src/index.ts',
      },
    )
    .map((message) => message.ruleId);
}

describe('the BinaryTreeIndices import boundary', () => {
  it('allows an import from its own directory', () => {
    expect(ruleIdsFor("import { parent } from './index.js';\nvoid parent;\n")).toEqual([]);
  });

  it.each([
    ['another core package', '@oaknational/result'],
    ['a Node built-in', 'node:fs'],
    ['an npm package', 'zod'],
    ['a path out of its directory', '../../result/src/index.js'],
    ['a ./ path that climbs out of its directory', './../../result/src/index.js'],
  ])('rejects an import from %s', (_name, specifier) => {
    expect(ruleIdsFor(`import { thing } from '${specifier}';\nvoid thing;\n`)).toEqual([
      'no-restricted-imports',
    ]);
  });

  it('rejects a type-only import from another package', () => {
    expect(
      ruleIdsFor("import type { Result } from '@oaknational/result';\nexport type { Result };\n"),
    ).toEqual(['no-restricted-imports']);
  });

  it('rejects a re-export from another package', () => {
    expect(ruleIdsFor("export { ok } from '@oaknational/result';\n")).toEqual([
      'no-restricted-imports',
    ]);
  });
});
