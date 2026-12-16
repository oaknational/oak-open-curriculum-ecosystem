/**
 * Proves the source of `foundations-overrides.ts`, over workspace files each
 * case writes: which overrides are refused, and that a file whose overrides
 * cannot be read is itself refused.
 */
import { describe, expect, it } from 'vitest';

import { checkOverrides } from './foundations-overrides.js';

const TOOLS = { every: ['a-tool', '@a-scope/a-tool'], testSupport: ['a-helper-tool'] };

/** A workspace file that overrides one name with one specifier. */
function overriding(name: string, specifier: string): string {
  return `packages:\n  - agent-tools\noverrides:\n  '${name}': '${specifier}'\n`;
}

/** What is said of a file whose overrides cannot be read, before the reason. */
const UNREADABLE = 'has overrides that could not be read, so none could be checked.';

describe('checkOverrides', () => {
  it('refuses an override of a package of the foundations, and says which', () => {
    expect(
      checkOverrides(overriding('@oaknational/foundations-parts', 'npm:lodash@4'), TOOLS),
    ).toStrictEqual([
      {
        rule: 'foundations-read-whole',
        path: 'pnpm-workspace.yaml',
        what: 'overrides @oaknational/foundations-parts with npm:lodash@4, so the package a manifest lists by name may not be the one installed.',
        cure: 'Remove the override: a package of the foundations is installed as the manifests list it.',
      },
    ]);
  });

  it.each([
    '@oaknational/foundations',
    '@oaknational/foundations-a-name-no-package-has',
    '@oaknational/foundations-parts@1',
    'a-package>@oaknational/foundations-parts',
    'a-package@2>@oaknational/foundations-parts@^1',
    '@oaknational/foundations-parts>a-package',
  ])('refuses the key %s', (name) => {
    expect(checkOverrides(overriding(name, '1.0.0'), TOOLS)).toHaveLength(1);
  });

  it.each([
    'npm:@oaknational/foundations-parts@1.0.0',
    'npm:@oaknational/foundations',
    'link:packages/foundations/parts',
    'file:./packages/foundations/parts',
    'link:packages/foundations',
    'link:packages/foundations/',
    'link:./packages/../packages/foundations/parts',
    'file:packages//foundations/./parts',
    'portal:packages/core/../foundations/parts',
    'link:../a-checkout/packages/foundations/parts',
    './packages/core/../foundations/parts',
  ])('refuses another name that installs %s', (specifier) => {
    expect(checkOverrides(overriding('a-package', specifier), TOOLS)).toHaveLength(1);
  });

  it.each([
    ['a-package@^6', '>=6.29.1 <7'],
    ['@oaknational/foundationsx', '1.0.0'],
    ['@oaknational/result', 'workspace:*'],
    ['a-package', 'npm:@oaknational/foundationsx@1'],
    ['a-package', 'link:packages/foundations-x/y'],
    ['a-package', 'link:packages/foundations/../core/a'],
    ['a-package', 'npm:another@1'],
    ['a-package', 'https://example.com/a-package.tgz'],
    ['another>a-tool', 'npm:another@1'],
    ['a-toolx', 'npm:another@1'],
    ['a-tool', '>=1.0.0 <2'],
    ['@a-scope/a-tool@^1', '^1.2.3'],
    ['a-tool', '$a-tool'],
  ])('passes the override of %s with %s', (name, specifier) => {
    expect(checkOverrides(overriding(name, specifier), TOOLS)).toStrictEqual([]);
  });

  it.each([
    ['a-tool', 'npm:another@1'],
    ['a-tool@^1', 'npm:another@1'],
    ['@a-scope/a-tool', 'link:tools/a-tool'],
    ['@a-scope/a-tool@1', 'https://example.com/a-tool.tgz'],
    ['a-helper-tool', 'file:tools/a-helper-tool'],
  ])('refuses the override of the tool %s with %s', (name, specifier) => {
    expect(checkOverrides(overriding(name, specifier), TOOLS)).toStrictEqual([
      {
        rule: 'foundations-read-whole',
        path: 'pnpm-workspace.yaml',
        what: `overrides ${name} with ${specifier}, so the tool the foundations list by that name may not be the one installed.`,
        cure: 'Override a tool of the foundations with a version or a range, or remove the override.',
      },
    ]);
  });

  it('finds each override that names a package of the foundations, among others', () => {
    const text = [
      'overrides:',
      "  '@oaknational/foundations': '1.0.0'",
      "  a-package: '1.0.0'",
      "  another: 'npm:@oaknational/foundations-steps@1'",
    ].join('\n');
    expect(checkOverrides(text, TOOLS)).toHaveLength(2);
  });

  it('passes a workspace file with no overrides', () => {
    expect(checkOverrides('packages:\n  - agent-tools\n', TOOLS)).toStrictEqual([]);
  });

  it.each([
    { file: 'that is not a mapping', text: '- agent-tools', reason: 'The file is not a mapping.' },
    {
      file: 'whose overrides are a list',
      text: 'overrides:\n  - a-package',
      reason: 'The overrides are not a mapping.',
    },
    {
      file: 'whose overrides are null',
      text: 'overrides:',
      reason: 'The overrides are not a mapping.',
    },
    {
      file: 'that overrides a name with a number',
      text: 'overrides:\n  a-package: 1',
      reason: 'The override of a-package is not a string.',
    },
  ])('refuses a workspace file $file', ({ text, reason }) => {
    expect(checkOverrides(text, TOOLS)).toStrictEqual([
      {
        rule: 'foundations-read-whole',
        path: 'pnpm-workspace.yaml',
        what: `${UNREADABLE} ${reason}`,
        cure: 'Mend the file so that it can be read.',
      },
    ]);
  });

  it('refuses a workspace file that is not YAML, with the reason on one line', () => {
    const findings = checkOverrides('overrides: [', TOOLS);
    expect(findings).toHaveLength(1);
    const [finding] = findings;
    expect(finding.what.startsWith(`${UNREADABLE} The file is not YAML: `)).toBe(true);
    expect(finding.what).not.toContain('\n');
  });
});
