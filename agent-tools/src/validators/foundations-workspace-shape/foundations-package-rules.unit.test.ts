/**
 * Proves the source of `foundations-package-rules.ts`, over listings and
 * manifests each case writes: which folders are packages, what each is named,
 * and where the class is stated.
 */
import { describe, expect, it } from 'vitest';

import { checkPackages } from './foundations-package-rules.js';

const LAYERS = { names: ['lower', 'upper'] };
const CLASS = 'capability-foundations';
const RULE = 'foundations-packages-are-the-list';

/** Every folder that is a package, with the name its folder gives it. */
const PACKAGES = [
  { folder: 'lower', name: '@oaknational/foundations-lower' },
  { folder: 'upper', name: '@oaknational/foundations' },
  { folder: 'test-support', name: '@oaknational/foundations-test-support' },
  { folder: 'proofs', name: '@oaknational/foundations-proofs' },
];

/** The manifests given, judged with a listing that holds each of them. */
function check(...manifests: readonly { readonly path: string; readonly content: string }[]) {
  const entries = manifests.map(({ path }) => ({ path, mode: '100644' }));
  return checkPackages(LAYERS, entries, manifests);
}

function manifest(path: string, fields: object) {
  return { path, content: JSON.stringify(fields) };
}

function manifestOf(folder: string, fields: object) {
  return manifest(`packages/foundations/${folder}/package.json`, fields);
}

describe('checkPackages, a folder of the foundations', () => {
  it.each(PACKAGES)(
    'passes $folder named $name, and refuses it named for another',
    ({ folder, name }) => {
      expect(check(manifestOf(folder, { name, workspaceClass: CLASS }))).toStrictEqual([]);
      const other = `${name}-x`;
      expect(check(manifestOf(folder, { name: other, workspaceClass: CLASS }))).toStrictEqual([
        {
          rule: RULE,
          path: `packages/foundations/${folder}/package.json`,
          what: `is named ${other}; its folder gives ${name}.`,
          cure: `Name it ${name}: a package takes its name from its folder.`,
        },
      ]);
    },
  );

  it('refuses a package with no name', () => {
    expect(check(manifestOf('lower', { workspaceClass: CLASS }))).toStrictEqual([
      expect.objectContaining({
        what: 'is named nothing; its folder gives @oaknational/foundations-lower.',
      }),
    ]);
  });

  it('refuses a folder the list does not name, and says nothing more of it', () => {
    expect(check(manifestOf('upper-internals', { name: 'x' }))).toStrictEqual([
      {
        rule: RULE,
        path: 'packages/foundations/upper-internals',
        what: 'is a folder that packages/foundations/layers.json does not name.',
        cure: 'Add the layer to the list at its place, or move the folder into the layer it belongs to.',
      },
    ]);
  });

  it.each(PACKAGES)('refuses $folder with no manifest at its root', ({ folder }) => {
    const path = `packages/foundations/${folder}/a/index.ts`;
    expect(checkPackages(LAYERS, [{ path, mode: '100644' }], [])).toStrictEqual([
      {
        rule: RULE,
        path: `packages/foundations/${folder}`,
        what: 'has no package.json at its root.',
        cure: 'Every folder directly in packages/foundations is a package. Give it its manifest, or remove the folder.',
      },
    ]);
  });

  it('passes a layer that has no folder, and the files beside the packages', () => {
    const entries = [
      { path: 'packages/foundations/layers.json', mode: '100644' },
      { path: 'packages/core/a/index.ts', mode: '100644' },
    ];
    expect(checkPackages(LAYERS, entries, [])).toStrictEqual([]);
  });

  it.each(['{', '[]', 'null'])('leaves the manifest %s to the rules of manifests', (content) => {
    expect(check({ path: 'packages/foundations/lower/package.json', content })).toStrictEqual([]);
    expect(check({ path: 'package.json', content })).toStrictEqual([]);
  });
});

describe('checkPackages, the class', () => {
  it.each([{}, { workspaceClass: 'another' }, { workspaceClass: [CLASS] }])(
    'refuses a package that states %j',
    (fields) => {
      const name = '@oaknational/foundations-lower';
      expect(check(manifestOf('lower', { name, ...fields }))).toStrictEqual([
        {
          rule: RULE,
          path: 'packages/foundations/lower/package.json',
          what: 'does not state the class capability-foundations.',
          cure: 'Every package under packages/foundations declares the class on its manifest: "workspaceClass": "capability-foundations".',
        },
      ]);
    },
  );

  it.each(['package.json', 'packages/core/a/package.json', 'packages/foundations-x/package.json'])(
    'refuses %s that states it, and passes one that states another',
    (path) => {
      expect(check(manifest(path, { workspaceClass: 'another' }))).toStrictEqual([]);
      expect(check(manifest(path, { workspaceClass: CLASS }))).toStrictEqual([
        {
          rule: RULE,
          path,
          what: 'states the class capability-foundations outside packages/foundations.',
          cure: 'The class is declared where ADR-041 places it. Move the package under packages/foundations, at its layer, or remove the declaration.',
        },
      ]);
    },
  );
});
