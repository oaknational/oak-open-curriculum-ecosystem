/**
 * Proves the source of `foundations-registration-rule.ts`, over workspace files
 * each case writes: which packages an entry covers, and which it leaves out.
 */
import { describe, expect, it } from 'vitest';

import { checkRegistered } from './foundations-registration-rule.js';

const LAYERS = { names: ['lower', 'upper'] };

function tracked(...paths: readonly string[]) {
  return paths.map((path) => ({ path: `packages/foundations/${path}`, mode: '100644' }));
}

/** What is said of the package `lower` under a workspace file of these entries. */
function check(...packages: readonly string[]) {
  const workspace = JSON.stringify({ packages });
  return checkRegistered(LAYERS, tracked('lower/package.json'), workspace);
}

const UNREGISTERED = [
  {
    rule: 'foundations-packages-are-the-list',
    path: 'packages/foundations/lower',
    what: 'is a package that pnpm-workspace.yaml leaves out, so nothing builds, lints or tests it.',
    cure: 'Add its folder to the packages of pnpm-workspace.yaml, and remove any entry that takes it out.',
  },
];

describe('checkRegistered', () => {
  it.each([
    'packages/foundations/lower',
    './packages/foundations/lower/',
    'packages/foundations/*',
    'packages/**',
    'packages/foundations/{lower,upper}',
  ])('passes a package that the entry %s covers', (entry) => {
    expect(check('agent-tools', entry)).toStrictEqual([]);
  });

  it.each([
    'packages/foundations',
    'packages/foundations/upper',
    'packages/*',
    'packages/foundations/lower/*',
    'packages/foundations/lower-x',
    '!packages/core/*',
  ])('refuses a package that the one entry %s does not cover', (entry) => {
    expect(check(entry)).toStrictEqual(UNREGISTERED);
  });

  it.each(['!packages/foundations/lower', '!./packages/foundations/*', '!**/lower'])(
    'refuses a package that the entry %s takes out, wherever it stands',
    (entry) => {
      expect(check(entry, 'packages/foundations/*')).toStrictEqual(UNREGISTERED);
      expect(check('packages/foundations/*', entry)).toStrictEqual(UNREGISTERED);
    },
  );

  it('passes when a negated entry takes out another package', () => {
    expect(check('packages/foundations/*', '!packages/foundations/upper')).toStrictEqual([]);
  });

  it('holds test-support and proofs to it, and leaves other folders to their own rules', () => {
    const entries = tracked(
      'test-support/package.json',
      'proofs/package.json',
      'other/package.json',
      'upper/a/index.ts',
      'layers.json',
    );
    const paths = checkRegistered(LAYERS, entries, 'packages: [agent-tools]').map(
      ({ path }) => path,
    );
    expect(paths).toStrictEqual([
      'packages/foundations/test-support',
      'packages/foundations/proofs',
    ]);
  });

  it.each(['packages: [', 'overrides: {}', 'packages: []'])(
    'refuses every package under a file that gives no entries: %s',
    (workspace) => {
      expect(checkRegistered(LAYERS, tracked('lower/package.json'), workspace)).toStrictEqual(
        UNREGISTERED,
      );
    },
  );
});
