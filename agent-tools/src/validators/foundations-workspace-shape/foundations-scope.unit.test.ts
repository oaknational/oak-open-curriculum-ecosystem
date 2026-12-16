/**
 * Proves the source of `foundations-scope.ts`: which tracked paths the gate
 * reads, what each text is to it, and that a text it cannot have stops the
 * check with its path.
 */
import { describe, expect, it } from 'vitest';

import { gatherTexts, isRead, LIMITS } from './foundations-scope.js';

const LIST = 'packages/foundations/layers.json';
const README = 'packages/foundations/README.md';
const WORKSPACE = 'pnpm-workspace.yaml';
const CONFIGURATION = 'packages/foundations/lower/eslint.config.ts';
const VALIDATOR = 'agent-tools/src/validators/foundations-workspace-shape/a-policy.ts';
const PLUGIN = 'packages/core/oak-eslint/src/configs/a-config.ts';
const CRUISER = '.dependency-cruiser.mjs';

const READ = [
  LIST,
  README,
  WORKSPACE,
  'package.json',
  'packages/core/a/package.json',
  CONFIGURATION,
  VALIDATOR,
  PLUGIN,
  CRUISER,
];
const NOT_READ = [
  'README.md',
  'packages/foundations/lower/README.md',
  'a/pnpm-workspace.yaml',
  'a-package.json',
  'eslint.config.ts',
  'packages/core/a/eslint.config.ts',
  'packages/core/another/eslint.config.ts',
  'packages/foundations/eslint.config.ts',
  'packages/foundations/lower/a/eslint.config.ts',
  'packages/foundations/lower/vitest.config.ts',
  'agent-tools/src/validators/foundations-workspace-shape/a-policy.unit.test.ts',
  'agent-tools/src/validators/code-owner-names/a-policy.ts',
  'packages/core/oak-eslint/README.md',
  'packages/core/oak-eslint/a.ts',
  'packages/core/oak-eslint/src/rules/README.md',
];

/** Files of the paths given, the path of each its text. */
function files(paths: readonly string[]) {
  return paths.map((path) => ({ path, content: path }));
}

function entries(paths: readonly string[]) {
  return paths.map((path) => ({ path, mode: '100644' }));
}

describe('LIMITS', () => {
  it('are the numbers the README states', () => {
    expect(LIMITS).toStrictEqual({ typescriptFiles: 5, files: 7, folders: 7 });
  });
});

describe('isRead', () => {
  it.each(READ)('reads %s', (path) => {
    expect(isRead(path)).toBe(true);
  });

  it.each(NOT_READ)('does not read %s', (path) => {
    expect(isRead(path)).toBe(false);
  });
});

describe('gatherTexts', () => {
  it('gives each text its place, and every entry', () => {
    const tracked = entries([...READ, ...NOT_READ]);
    expect(gatherTexts(tracked, files(READ))).toStrictEqual({
      ok: true,
      value: {
        layers: LIST,
        readme: README,
        workspace: WORKSPACE,
        manifests: files(['package.json', 'packages/core/a/package.json']),
        configurations: files([CONFIGURATION]),
        sources: files([VALIDATOR, PLUGIN, CRUISER]),
        entries: tracked,
      },
    });
  });

  it('leaves the list and the README to the gate when they are not tracked', () => {
    expect(gatherTexts(entries([WORKSPACE]), files([WORKSPACE]))).toMatchObject({
      ok: true,
      value: { layers: undefined, readme: undefined },
    });
  });

  it('names a tracked path whose text was not read', () => {
    expect(gatherTexts(entries([WORKSPACE, CRUISER]), files([WORKSPACE]))).toStrictEqual({
      ok: false,
      error: "tracked file '.dependency-cruiser.mjs' is not text, so it could not be checked",
    });
  });

  it('says when the workspace file is not tracked', () => {
    expect(gatherTexts([], [])).toStrictEqual({
      ok: false,
      error: "'pnpm-workspace.yaml' is not tracked, so its overrides could not be checked",
    });
  });
});
