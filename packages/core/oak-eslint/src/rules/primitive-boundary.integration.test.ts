import { describe, expect, it } from 'vitest';

import { selfContainedPrimitiveImportRules } from './primitive-boundary.js';
import { lintStrictFixture } from './strict-lint-harness.js';

/**
 * Engine-level pins for the self-contained Primitive import boundary: linted
 * through the real strict config, a Primitive's production source may import
 * only from its own directory, by a `./` path.
 */

const PRIMITIVE_SOURCE_FILE = 'packages/core/example-primitive/src/fixture.ts';
const BOUNDARY_RULE = 'no-restricted-imports';

const IMPORT_FORMS = [
  ['value import', (specifier: string) => `import value from '${specifier}';\nvoid value;`],
  [
    'type-only import',
    (specifier: string) => `import type { Value } from '${specifier}';\nexport type { Value };`,
  ],
  ['named re-export', (specifier: string) => `export { value } from '${specifier}';`],
  ['export-all', (specifier: string) => `export * from '${specifier}';`],
] as const;

const FORBIDDEN_SPECIFIERS = [
  ['a Node built-in', 'node:fs'],
  ['a workspace package', '@oaknational/result'],
  ['an npm package', 'zod'],
  ['a parent-directory path', '../outside.js'],
  ['a path that climbs out through a nested ..', './nested/../../outside.js'],
] as const;

const LAWFUL_SPECIFIERS = [
  ['a sibling module', './outcomes.js'],
  ['a module in a subdirectory', './geometry/children.js'],
] as const;

/**
 * Import forms the entry's `no-restricted-imports` never sees, each refused
 * whatever its specifier by a named rule of the strict config, so the
 * boundary has no side door.
 */
const FORMS_REFUSED_BY_STRICT = [
  [
    'import-equals declaration',
    (specifier: string) => `import vendor = require('${specifier}');\nvoid vendor;`,
    '@typescript-eslint/no-require-imports',
  ],
  [
    'CommonJS require',
    (specifier: string) => `const vendor = require('${specifier}');\nvoid vendor;`,
    '@typescript-eslint/no-require-imports',
  ],
  [
    'type-import query',
    (specifier: string) => `type Value = import('${specifier}').Value;\nexport type { Value };`,
    '@typescript-eslint/consistent-type-imports',
  ],
  [
    'dynamic import',
    (specifier: string) => `void import('${specifier}');`,
    '@oaknational/no-dynamic-import',
  ],
] as const;

function ruleIdsFor(source: string): readonly (string | null)[] {
  return lintStrictFixture(source, PRIMITIVE_SOURCE_FILE, selfContainedPrimitiveImportRules).map(
    (issue) => issue.ruleId,
  );
}

function boundaryRuleIdsFor(source: string): readonly (string | null)[] {
  return ruleIdsFor(source).filter((ruleId) => ruleId === BOUNDARY_RULE);
}

describe('self-contained Primitive import boundary', () => {
  describe.each(IMPORT_FORMS)('%s', (_form, sourceFor) => {
    it.each(FORBIDDEN_SPECIFIERS)('refuses %s', (_name, specifier) => {
      expect(boundaryRuleIdsFor(sourceFor(specifier))).toEqual([BOUNDARY_RULE]);
    });

    it.each(LAWFUL_SPECIFIERS)('admits %s', (_name, specifier) => {
      expect(boundaryRuleIdsFor(sourceFor(specifier))).toEqual([]);
    });
  });

  describe.each(FORMS_REFUSED_BY_STRICT)('%s', (_form, sourceFor, refusingRule) => {
    it.each([...FORBIDDEN_SPECIFIERS, ...LAWFUL_SPECIFIERS])(
      `is refused by ${refusingRule} for %s`,
      (_name, specifier) => {
        expect(ruleIdsFor(sourceFor(specifier))).toContain(refusingRule);
      },
    );
  });
});
