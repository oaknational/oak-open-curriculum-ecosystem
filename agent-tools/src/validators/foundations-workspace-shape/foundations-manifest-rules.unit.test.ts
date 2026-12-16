/**
 * Proves the source of `foundations-manifest-rules.ts`, over a list, tools and
 * manifests each case writes: what each kind of manifest may list, and that a
 * manifest no rule can read is itself refused.
 *
 * A finding is compared with what it says as well as its rule, because two
 * clauses of one rule are told apart by their text alone.
 */
import { describe, expect, it } from 'vitest';

import { checkManifests } from './foundations-manifest-rules.js';

const LAYERS = { names: ['parts', 'steps', 'structures', 'top'] };
const WITH_BETWEEN = { names: ['parts', 'steps', 'between', 'top'] };
const TOOLS = { every: ['a-tool'], testSupport: ['a-helper-tool'] };

const FIELDS = [
  'dependencies',
  'devDependencies',
  'peerDependencies',
  'optionalDependencies',
] as const;
type Field = (typeof FIELDS)[number];

const PARTS = 'packages/foundations/parts/package.json';
const STEPS = 'packages/foundations/steps/package.json';
const BETWEEN = 'packages/foundations/between/package.json';
const TOP = 'packages/foundations/top/package.json';
const TEST_SUPPORT = 'packages/foundations/test-support/package.json';
const CORE_X = 'packages/core/x/package.json';

/** The names as one dependency field holds them. */
function field(name: Field, ...listed: readonly string[]) {
  return { [name]: Object.fromEntries(listed.map((entry) => [entry, '1.0.0'])) };
}

/** A manifest at a path, of the fields given. */
function manifest(path: string, ...fields: readonly ReturnType<typeof field>[]) {
  return { path, content: JSON.stringify(Object.assign({ name: 'a-package' }, ...fields)) };
}

/** What the policy says of some manifests: the rule, the path and what is wrong. */
function said(layers: typeof LAYERS, ...manifests: readonly { path: string; content: string }[]) {
  return checkManifests(layers, TOOLS, manifests).map(({ rule, path, what }) => ({
    rule,
    path,
    what,
  }));
}

function notEarlier(path: string, name: string, layer: string) {
  const what = `lists ${name}, which is not a layer earlier in packages/foundations/layers.json than ${layer}.`;
  return { rule: 'foundations-layers-import-downward', path, what };
}

function inside(path: string, name: string) {
  const what = `lists ${name}, a package inside the foundations.`;
  return { rule: 'foundations-entered-by-the-top-layer', path, what };
}

function nothingLeaves(path: string, what: string) {
  return { rule: 'foundations-nothing-leaves', path, what };
}

function notEarlierLayer(path: string, name: string) {
  return nothingLeaves(path, `lists ${name}, and a layer depends on nothing but earlier layers.`);
}

function notATool(path: string, name: string) {
  return nothingLeaves(path, `lists ${name}, which is not among the tools of the foundations.`);
}

describe('checkManifests, of the manifest of a layer', () => {
  it.each(FIELDS)('refuses a later layer in %s', (name) => {
    expect(said(LAYERS, manifest(PARTS, field(name, '@oaknational/foundations-steps')))).toEqual([
      notEarlier(PARTS, '@oaknational/foundations-steps', 'parts'),
    ]);
  });

  it('refuses a later layer once, though two fields list it', () => {
    const twice = manifest(
      PARTS,
      field('dependencies', '@oaknational/foundations-steps'),
      field('devDependencies', '@oaknational/foundations-steps'),
    );

    expect(said(LAYERS, twice)).toEqual([
      notEarlier(PARTS, '@oaknational/foundations-steps', 'parts'),
    ]);
  });

  it('refuses the package of the layer itself', () => {
    expect(
      said(LAYERS, manifest(PARTS, field('dependencies', '@oaknational/foundations-parts'))),
    ).toEqual([notEarlier(PARTS, '@oaknational/foundations-parts', 'parts')]);
  });

  it('refuses a layer the list places after it, whatever the layer is called', () => {
    expect(
      said(
        WITH_BETWEEN,
        manifest(STEPS, field('dependencies', '@oaknational/foundations-between')),
      ),
    ).toEqual([notEarlier(STEPS, '@oaknational/foundations-between', 'steps')]);
  });

  it('passes every layer the list places before it', () => {
    const lower = ['@oaknational/foundations-steps', '@oaknational/foundations-parts'];

    expect(
      said(
        WITH_BETWEEN,
        manifest(BETWEEN, field('dependencies', ...lower)),
        manifest(TOP, field('dependencies', ...lower, '@oaknational/foundations-between')),
      ),
    ).toEqual([]);
  });

  it.each([
    { name: 'dependencies', listed: ['an-npm-package', '@oaknational/result'] },
    { name: 'peerDependencies', listed: ['an-npm-package'] },
    { name: 'optionalDependencies', listed: ['an-npm-package'] },
  ] as const)('refuses anything outside the foundations in $name', ({ name, listed }) => {
    expect(said(LAYERS, manifest(PARTS, field(name, ...listed)))).toEqual(
      listed.map((entry) => notEarlierLayer(PARTS, entry)),
    );
  });

  it('passes for development a tool of every package, and refuses what is no tool', () => {
    expect(said(LAYERS, manifest(PARTS, field('devDependencies', 'a-tool', 'lodash')))).toEqual([
      notATool(PARTS, 'lodash'),
    ]);
  });

  it('refuses a tool anywhere but for development', () => {
    expect(said(LAYERS, manifest(PARTS, field('dependencies', 'a-tool')))).toEqual([
      notEarlierLayer(PARTS, 'a-tool'),
    ]);
  });

  it('refuses for development a tool of test-support alone', () => {
    expect(said(LAYERS, manifest(PARTS, field('devDependencies', 'a-helper-tool')))).toEqual([
      notATool(PARTS, 'a-helper-tool'),
    ]);
  });

  it('passes test-support for development, and refuses it anywhere else', () => {
    const helper = '@oaknational/foundations-test-support';

    expect(said(LAYERS, manifest(STEPS, field('devDependencies', helper)))).toEqual([]);
    expect(said(LAYERS, manifest(STEPS, field('dependencies', helper)))).toEqual([
      notEarlierLayer(STEPS, helper),
    ]);
  });
});

describe('checkManifests, of the manifest of test-support', () => {
  it.each(FIELDS)('refuses a layer in %s', (name) => {
    const layer = '@oaknational/foundations-structures';

    expect(said(LAYERS, manifest(TEST_SUPPORT, field(name, layer)))).toEqual([
      nothingLeaves(TEST_SUPPORT, `lists ${layer}: test-support depends on no layer.`),
    ]);
  });

  it('passes for development a tool of every package and one of its own, and no other name', () => {
    const listed = field('devDependencies', 'a-tool', 'a-helper-tool', 'lodash');

    expect(said(LAYERS, manifest(TEST_SUPPORT, listed))).toEqual([
      notATool(TEST_SUPPORT, 'lodash'),
    ]);
  });

  it('refuses a tool of its own anywhere but for development', () => {
    expect(said(LAYERS, manifest(TEST_SUPPORT, field('dependencies', 'a-helper-tool')))).toEqual([
      notATool(TEST_SUPPORT, 'a-helper-tool'),
    ]);
  });
});

describe('checkManifests, of a manifest of the estate', () => {
  it.each([CORE_X, 'package.json'])('refuses a package inside the foundations in %s', (path) => {
    expect(
      said(LAYERS, manifest(path, field('dependencies', '@oaknational/foundations-parts'))),
    ).toEqual([inside(path, '@oaknational/foundations-parts')]);
  });

  it('passes the package of the top layer, and a name that only begins as it does', () => {
    const listed = field('dependencies', '@oaknational/foundations', '@oaknational/foundationsx');

    expect(said(LAYERS, manifest(CORE_X, listed))).toEqual([]);
  });
});

describe('checkManifests, of any manifest', () => {
  it.each([STEPS, CORE_X])('refuses proofs in %s', (path) => {
    const listed = field('devDependencies', '@oaknational/foundations-proofs');

    expect(said(LAYERS, manifest(path, listed))).toEqual([
      nothingLeaves(path, 'lists @oaknational/foundations-proofs: nothing depends on proofs.'),
    ]);
  });

  it.each(['proofs', 'a-folder-the-list-does-not-name'])(
    'judges no other name that the manifest of %s lists',
    (folder) => {
      const listed = field('dependencies', '@oaknational/foundations-parts', 'lodash');

      expect(said(LAYERS, manifest(`packages/foundations/${folder}/package.json`, listed))).toEqual(
        [],
      );
    },
  );

  it('refuses a manifest that is not at the root of a package, and judges nothing else of it', () => {
    const later = field(
      'dependencies',
      '@oaknational/foundations-steps',
      '@oaknational/foundations-proofs',
    );
    const inAnElement = 'packages/foundations/parts/tree-arithmetic/package.json';
    const inNoPackage = 'packages/foundations/package.json';
    const misplaced = {
      rule: 'foundations-packages-are-the-list',
      what: 'is a manifest that is not at the root of a package of the foundations.',
    };

    expect(
      said(LAYERS, manifest(inAnElement, later), manifest(inNoPackage, later), manifest(PARTS)),
    ).toEqual([
      { ...misplaced, path: inAnElement },
      { ...misplaced, path: inNoPackage },
    ]);
  });

  it.each([
    { unreadable: 'text that is not JSON', content: '{' },
    { unreadable: 'an array', content: '[]' },
    { unreadable: 'a dependency field that is a string', content: '{"dependencies": "lodash"}' },
    { unreadable: 'a dependency field that is null', content: '{"dependencies": null}' },
  ])('refuses $unreadable, and still judges the manifest beside it', ({ content }) => {
    const breach = manifest(CORE_X, field('dependencies', '@oaknational/foundations-parts'));

    expect(said(LAYERS, { path: PARTS, content }, breach)).toEqual([
      {
        rule: 'foundations-read-whole',
        path: PARTS,
        what: 'is not a JSON object whose dependency fields are objects, so nothing in it could be checked.',
      },
      inside(CORE_X, '@oaknational/foundations-parts'),
    ]);
  });
});
