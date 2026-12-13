import { describe, expect, it } from 'vitest';

import { foundationsEntryImportRules, foundationsUnitImportRules } from './foundations.js';
import { lintStrictFixture } from '../rules/strict-lint-harness.js';

/**
 * Engine-level pins for the import rules of a foundations workspace, linted
 * through the real strict config: a unit imports only from its own folder,
 * and above level 1 from a package's public entry; the public entry imports
 * only from its units' folders.
 */

const UNIT_FILE = 'packages/foundations/example/src/unit/fixture.ts';
const ENTRY_FILE = 'packages/foundations/example/src/index.ts';
const BOUNDARY_RULE = 'no-restricted-imports';

const IMPORT_FORMS = [
  ['value import', (specifier: string) => `import value from '${specifier}';\nvoid value;`],
  [
    'type-only import',
    (specifier: string) => `import type { Value } from '${specifier}';\nexport type { Value };`,
  ],
  ['named re-export', (specifier: string) => `export { value } from '${specifier}';`],
] as const;

function boundaryRuleIdsFor(
  source: string,
  filename: string,
  rules: Parameters<typeof lintStrictFixture>[2],
): readonly (string | null)[] {
  return lintStrictFixture(source, filename, rules)
    .map((issue) => issue.ruleId)
    .filter((ruleId) => ruleId === BOUNDARY_RULE);
}

describe.each(IMPORT_FORMS)('foundations import rules, %s', (_form, sourceFor) => {
  it.each([
    ['a Node built-in', 'node:fs', 1],
    ['an npm package', 'zod', 2],
    ['a parent-directory path', '../other/a.js', 2],
    ['the parent folder itself', './..', 2],
    ['a nested path', './nested/a.js', 2],
    ['a package entry, at level 1', '@oaknational/foundations-admission', 1],
    ['a deep path into a package', '@oaknational/foundations-admission/dist/index.js', 2],
  ])('a unit refuses %s', (_name, specifier, level) => {
    const rules = foundationsUnitImportRules(level);
    expect(boundaryRuleIdsFor(sourceFor(specifier), UNIT_FILE, rules)).toEqual([BOUNDARY_RULE]);
  });

  it.each([
    ['a sibling module, at level 1', './count.js', 1],
    ['a sibling module, at level 2', './count.js', 2],
    ['a package entry, at level 2', '@oaknational/foundations-admission', 2],
  ])('a unit admits %s', (_name, specifier, level) => {
    const rules = foundationsUnitImportRules(level);
    expect(boundaryRuleIdsFor(sourceFor(specifier), UNIT_FILE, rules)).toEqual([]);
  });

  it.each([
    ['a package entry', '@oaknational/foundations-admission', [BOUNDARY_RULE]],
    ['a climb out through ..', './../unit/a.js', [BOUNDARY_RULE]],
    ["a unit's file", './unit/a.js', []],
  ])('the public entry, given %s', (_name, specifier, expected) => {
    expect(
      boundaryRuleIdsFor(sourceFor(specifier), ENTRY_FILE, foundationsEntryImportRules),
    ).toEqual(expected);
  });
});
