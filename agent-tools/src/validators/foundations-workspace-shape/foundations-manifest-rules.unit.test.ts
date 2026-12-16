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

/** The fields that list a package for more than development. */
const FIELDS_NOT_FOR_DEVELOPMENT = [
  'dependencies',
  'peerDependencies',
  'optionalDependencies',
] as const;

const PARTS = 'packages/foundations/parts/package.json';
const STEPS = 'packages/foundations/steps/package.json';
const BETWEEN = 'packages/foundations/between/package.json';
const TOP = 'packages/foundations/top/package.json';
const TEST_SUPPORT = 'packages/foundations/test-support/package.json';
const PROOFS = 'packages/foundations/proofs/package.json';
const UNLISTED = 'packages/foundations/a-folder-the-list-does-not-name/package.json';
const CORE_X = 'packages/core/x/package.json';

/** The package of test-support, as a manifest lists it. */
const HELPERS = '@oaknational/foundations-test-support';

/** What is said of a manifest that cannot be read, before the reason. */
const UNREADABLE =
  'is not a JSON object whose dependency fields are objects of strings, so nothing in it could be checked.';

/** The names as one dependency field holds them. */
function field(name: Field, ...listed: readonly string[]) {
  return { [name]: Object.fromEntries(listed.map((entry) => [entry, '1.0.0'])) };
}

/** A manifest at a path, of the fields given. */
function manifest(path: string, ...fields: readonly object[]) {
  return { path, content: JSON.stringify(Object.assign({ name: 'a-package' }, ...fields)) };
}

/** A dependency field that holds one name beside a specifier. */
function listing(name: string, specifier: unknown, inField: Field = 'dependencies') {
  return { [inField]: { [name]: specifier } };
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

function outsideTheLayers(path: string, name: string) {
  return nothingLeaves(path, `lists ${name}, and a layer depends on nothing but earlier layers.`);
}

function outsideDevelopment(path: string, name: string) {
  return nothingLeaves(path, `lists ${name} outside devDependencies.`);
}

function notATool(path: string, name: string) {
  return nothingLeaves(path, `lists ${name}, which is not among the tools of the foundations.`);
}

function listedAs(path: string, name: string, specifier: string) {
  const what = `lists ${name} as ${specifier}, so the package it names could not be checked.`;
  return { rule: 'foundations-read-whole', path, what };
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

  it('refuses the package of the top layer, which has no suffix', () => {
    expect(
      said(LAYERS, manifest(PARTS, field('dependencies', '@oaknational/foundations'))),
    ).toEqual([notEarlier(PARTS, '@oaknational/foundations', 'parts')]);
  });

  it('passes an earlier layer for development', () => {
    expect(
      said(LAYERS, manifest(STEPS, field('devDependencies', '@oaknational/foundations-parts'))),
    ).toEqual([]);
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
      listed.map((entry) => outsideTheLayers(PARTS, entry)),
    );
  });

  it('passes for development a tool of every package, and refuses what is no tool', () => {
    expect(said(LAYERS, manifest(PARTS, field('devDependencies', 'a-tool', 'lodash')))).toEqual([
      notATool(PARTS, 'lodash'),
    ]);
  });

  it.each(FIELDS_NOT_FOR_DEVELOPMENT)('refuses a tool in %s', (name) => {
    expect(said(LAYERS, manifest(PARTS, field(name, 'a-tool')))).toEqual([
      outsideDevelopment(PARTS, 'a-tool'),
    ]);
  });

  it('refuses a tool listed for development and in dependencies too', () => {
    const both = [field('dependencies', 'a-tool'), field('devDependencies', 'a-tool')];

    expect(said(LAYERS, manifest(PARTS, ...both))).toEqual([outsideDevelopment(PARTS, 'a-tool')]);
  });

  it('refuses for development a tool of test-support alone', () => {
    expect(said(LAYERS, manifest(PARTS, field('devDependencies', 'a-helper-tool')))).toEqual([
      notATool(PARTS, 'a-helper-tool'),
    ]);
  });

  it('passes test-support for development', () => {
    expect(said(LAYERS, manifest(STEPS, field('devDependencies', HELPERS)))).toEqual([]);
  });

  it.each(FIELDS_NOT_FOR_DEVELOPMENT)('refuses test-support in %s', (name) => {
    expect(said(LAYERS, manifest(STEPS, field(name, HELPERS)))).toEqual([
      outsideDevelopment(STEPS, HELPERS),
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

  it('refuses the package of the top layer', () => {
    const layer = '@oaknational/foundations';

    expect(said(LAYERS, manifest(TEST_SUPPORT, field('devDependencies', layer)))).toEqual([
      nothingLeaves(TEST_SUPPORT, `lists ${layer}: test-support depends on no layer.`),
    ]);
  });

  it('passes for development a tool of every package and one of its own, and no other name', () => {
    const listed = field('devDependencies', 'a-tool', 'a-helper-tool', 'lodash');

    expect(said(LAYERS, manifest(TEST_SUPPORT, listed))).toEqual([
      notATool(TEST_SUPPORT, 'lodash'),
    ]);
  });

  it.each(FIELDS_NOT_FOR_DEVELOPMENT)(
    'refuses its own tool, and the tool of all, in %s',
    (name) => {
      expect(said(LAYERS, manifest(TEST_SUPPORT, field(name, 'a-helper-tool', 'a-tool')))).toEqual([
        outsideDevelopment(TEST_SUPPORT, 'a-helper-tool'),
        outsideDevelopment(TEST_SUPPORT, 'a-tool'),
      ]);
    },
  );

  it('refuses for its source what is no tool, and what is a tool of its own in a layer', () => {
    expect(
      said(
        LAYERS,
        manifest(TEST_SUPPORT, field('dependencies', 'lodash')),
        manifest(PARTS, field('dependencies', 'a-helper-tool')),
      ),
    ).toEqual([notATool(TEST_SUPPORT, 'lodash'), outsideTheLayers(PARTS, 'a-helper-tool')]);
  });

  it('says where a name for development alone belongs', () => {
    expect(
      checkManifests(LAYERS, TOOLS, [manifest(PARTS, field('dependencies', 'a-tool'))]),
    ).toEqual([
      expect.objectContaining({ cure: 'It is for development alone. Move it to devDependencies.' }),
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

describe('checkManifests, of the name of a manifest of the estate', () => {
  it.each([
    '@oaknational/foundations',
    '@oaknational/foundations-parts',
    '@oaknational/foundations-x',
  ])('refuses %s, which is a name of the foundations', (name) => {
    expect(checkManifests(LAYERS, TOOLS, [manifest(CORE_X, { name })])).toEqual([
      {
        rule: 'foundations-packages-are-the-list',
        path: CORE_X,
        what: `is named ${name}, a name of the foundations, and stands outside packages/foundations.`,
        cure: 'Give the package another name. A package of the foundations is a folder of packages/foundations.',
      },
    ]);
  });

  it('passes a name that only begins as theirs do, no name, and theirs in their own folder', () => {
    expect(
      said(
        LAYERS,
        manifest(CORE_X, { name: '@oaknational/foundationsx' }),
        manifest(CORE_X, { name: undefined }),
        manifest(PARTS, { name: '@oaknational/foundations-parts' }),
        manifest(UNLISTED, { name: '@oaknational/foundations-x' }),
      ),
    ).toEqual([]);
  });
});

describe('checkManifests, of any manifest', () => {
  it.each([STEPS, CORE_X, TEST_SUPPORT, PROOFS, UNLISTED])('refuses proofs in %s', (path) => {
    const listed = field('devDependencies', '@oaknational/foundations-proofs');

    expect(said(LAYERS, manifest(path, listed))).toEqual([
      nothingLeaves(path, 'lists @oaknational/foundations-proofs: nothing depends on proofs.'),
    ]);
  });

  it.each([PROOFS, UNLISTED])('judges no other name that %s lists', (path) => {
    const listed = field('dependencies', '@oaknational/foundations-parts', 'lodash');

    expect(said(LAYERS, manifest(path, listed))).toEqual([]);
  });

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

  it('refuses a manifest both misplaced and unreadable as misplaced', () => {
    const path = 'packages/foundations/package.json';

    expect(said(LAYERS, { path, content: '{' })).toEqual([
      {
        rule: 'foundations-packages-are-the-list',
        path,
        what: 'is a manifest that is not at the root of a package of the foundations.',
      },
    ]);
  });
});

describe('checkManifests, of a manifest it cannot read', () => {
  it.each([
    ...FIELDS.flatMap((name) => [
      {
        unreadable: `${name} that is a string`,
        content: JSON.stringify({ [name]: 'lodash' }),
        reason: `Its field ${name} is not an object.`,
      },
      {
        unreadable: `${name} that gives a name no string`,
        content: JSON.stringify(listing('lodash', 4, name)),
        reason: `Its field ${name} gives lodash a specifier that is not a string.`,
      },
    ]),
    {
      unreadable: 'a dependency field that is null',
      content: '{"dependencies": null}',
      reason: 'Its field dependencies is not an object.',
    },
    { unreadable: 'an array', content: '[]', reason: 'Its text is JSON, and is not an object.' },
  ])('refuses $unreadable, says why, and judges the manifest beside it', ({ content, reason }) => {
    const breach = manifest(CORE_X, field('dependencies', '@oaknational/foundations-parts'));

    expect(said(LAYERS, { path: PARTS, content }, breach)).toEqual([
      { rule: 'foundations-read-whole', path: PARTS, what: `${UNREADABLE} ${reason}` },
      inside(CORE_X, '@oaknational/foundations-parts'),
    ]);
  });

  it('refuses text that is not JSON with the reason the parser gives, its path said once', () => {
    const [finding, ...others] = said(LAYERS, { path: PARTS, content: '{' });

    expect(others).toEqual([]);
    expect(finding).toMatchObject({ rule: 'foundations-read-whole', path: PARTS });
    expect(finding.what).toContain(`${UNREADABLE} Its text is not valid JSON: `);
    expect(finding.what).not.toContain(PARTS);
  });
});

describe('checkManifests, of a specifier', () => {
  it.each([
    'npm:lodash@4',
    'link:../parts',
    'file:../parts',
    'portal:../parts',
    '../parts',
    './parts',
    '/parts',
    '~/parts',
    'git+https://example.com/a-package.git',
    'an-owner/a-package',
    'https://example.com/a-package.tgz',
    '',
    'latest',
    '-',
    'workspace:@oaknational/foundations-parts@*',
    'workspace:a-package@^1.0.0',
    'workspace:a-package',
    'workspace:1.0.0 || a-package',
    'workspace:../parts',
    'workspace:',
  ])('refuses "%s" in the estate', (specifier) => {
    expect(said(LAYERS, manifest(CORE_X, listing('x', specifier)))).toEqual([
      listedAs(CORE_X, 'x', specifier),
    ]);
  });

  it.each([
    '1.2.3',
    '^1.2.3',
    '~1.2.3',
    '*',
    '^',
    '~',
    '>=1.0.0 <2.0.0',
    '>= 1.0.0',
    'workspace:*',
    'workspace:^',
    'workspace:~',
    'workspace:1.2.3-beta.1',
    'workspace:^1.2.3',
    'workspace:>=1.0.0 <2.0.0',
    'workspace:1.x || 3 - 4',
  ])('passes %s', (specifier) => {
    expect(said(LAYERS, manifest(CORE_X, listing('x', specifier)))).toEqual([]);
  });

  it.each([PARTS, TEST_SUPPORT, PROOFS, UNLISTED, 'package.json'])('refuses it in %s', (path) => {
    const alias = listing('a-tool', 'npm:lodash@4', 'devDependencies');

    expect(said(LAYERS, manifest(path, alias))).toEqual([listedAs(path, 'a-tool', 'npm:lodash@4')]);
  });

  it('judges the name by the other rules as well', () => {
    const name = '@oaknational/foundations-parts';

    expect(said(LAYERS, manifest(STEPS, listing(name, 'npm:lodash@4')))).toEqual([
      listedAs(STEPS, name, 'npm:lodash@4'),
    ]);
    expect(said(LAYERS, manifest(CORE_X, listing(name, 'npm:lodash@4')))).toEqual([
      inside(CORE_X, name),
      listedAs(CORE_X, name, 'npm:lodash@4'),
    ]);
  });

  it('makes one finding of a name and specifier, however many fields hold them', () => {
    const inThree = manifest(
      CORE_X,
      listing('x', 'npm:lodash@4'),
      listing('x', 'npm:lodash@4', 'devDependencies'),
      listing('x', 'link:../y', 'peerDependencies'),
    );

    expect(said(LAYERS, inThree)).toEqual([
      listedAs(CORE_X, 'x', 'npm:lodash@4'),
      listedAs(CORE_X, 'x', 'link:../y'),
    ]);
  });
});
