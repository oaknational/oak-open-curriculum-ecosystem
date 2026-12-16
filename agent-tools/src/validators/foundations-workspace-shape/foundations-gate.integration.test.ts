/**
 * Proves the source of `foundations-gate.ts` with the policies it composes,
 * over texts each case writes: that every policy is called, what a missing or
 * refused list or README stops, and how a finding is printed.
 */
import { describe, expect, it } from 'vitest';

import { checkFoundations, formatFinding, type FoundationsTexts } from './foundations-gate.js';
import { LIMITS, TOOLS as THE_TOOLS } from './foundations-scope.js';

/** The tools are the test's own; the limits are those the validator holds the foundations to. */
const TERMS = {
  tools: { every: ['a-tool'], testSupport: ['a-helper-tool'] },
  limits: LIMITS,
};

/** Each rule, with the link its finding is printed with and the heading that link names. */
const RULES = [
  {
    rule: 'foundations-layers-import-downward',
    link: 'packages/foundations/README.md#when-the-gate-refuses-an-import',
    heading: '## When the gate refuses an import',
  },
  {
    rule: 'foundations-entered-by-the-top-layer',
    link: 'packages/foundations/README.md#the-top-layer',
    heading: '## The top layer',
  },
  {
    rule: 'foundations-nothing-leaves',
    link: 'packages/foundations/README.md#nothing-leaves',
    heading: '## Nothing leaves',
  },
  {
    rule: 'foundations-folder-at-its-limit',
    link: 'packages/foundations/README.md#a-folder-at-its-limit',
    heading: '## A folder at its limit',
  },
  {
    rule: 'foundations-interface-file',
    link: 'packages/foundations/README.md#one-interface-a-folder',
    heading: '## One interface a folder',
  },
  {
    rule: 'foundations-where-an-element-sits',
    link: 'packages/foundations/README.md#where-an-element-sits',
    heading: '## Where an element sits',
  },
  {
    rule: 'foundations-one-configuration',
    link: 'packages/foundations/README.md#one-configuration-for-every-package',
    heading: '## One configuration for every package',
  },
  {
    rule: 'foundations-packages-are-the-list',
    link: 'packages/foundations/README.md#the-layers-and-their-packages',
    heading: '## The layers and their packages',
  },
  {
    rule: 'foundations-read-whole',
    link: 'packages/foundations/README.md#what-the-checker-reads',
    heading: '## What the checker reads',
  },
] as const;

const LIST = 'packages/foundations/layers.json';
const README = 'packages/foundations/README.md';
const LOWER = 'packages/foundations/lower/package.json';
const TOOL = 'packages/core/a-tool/package.json';
const SOURCE = 'a-folder/a-source.ts';

/** The finding for a text the gate cannot do without. */
const NOT_TRACKED = {
  rule: 'foundations-read-whole',
  what: 'is not tracked.',
  cure: 'Restore the file: the list names and orders the layers, and the README holds how each refusal is mended.',
};

function manifest(path: string, fields: object) {
  return { path, content: JSON.stringify(fields) };
}

/** Paths under `packages/foundations`, as tracked files. */
function tracked(...paths: readonly string[]) {
  return paths.map((path) => ({ path: `packages/foundations/${path}`, mode: '100644' }));
}

/** Texts that break no rule: a list, a README, and a manifest of each kind that has its place. */
const LAWFUL: FoundationsTexts = {
  layers: '["lower", "upper"]',
  readme: ['# The foundations', ...RULES.map(({ heading }) => heading)].join('\n\n'),
  manifests: [
    manifest('package.json', { dependencies: { '@oaknational/foundations': 'workspace:*' } }),
    manifest(TOOL, { name: 'a-tool', dependencies: { lodash: '1.0.0' } }),
    manifest(LOWER, { devDependencies: { 'a-tool': 'workspace:*' } }),
    manifest('packages/foundations/upper/package.json', {
      dependencies: { '@oaknational/foundations-lower': 'workspace:*' },
    }),
    manifest('packages/foundations/test-support/package.json', {
      devDependencies: { 'a-helper-tool': '1.0.0' },
    }),
    manifest('packages/foundations/proofs/package.json', {
      dependencies: { '@oaknational/foundations-lower': 'workspace:*' },
    }),
  ],
  sources: [{ path: SOURCE, content: `'${README}#the-top-layer'` }],
  configurations: [],
  workspace: "overrides:\n  a-package: '1.0.0'\n",
  entries: [
    { path: LIST, mode: '100644' },
    { path: 'a-link', mode: '120000' },
  ],
};

/** The elements of a package at every limit, the first of them with a part. */
const ELEMENTS = ['a', 'b', 'c', 'd', 'e', 'f', 'g'];
const CONFIGURATION = {
  path: 'packages/foundations/lower/eslint.config.ts',
  content:
    "import { createFoundationsWorkspaceConfig } from '@oaknational/eslint-plugin-standards';\n\n" +
    'export default createFoundationsWorkspaceConfig({ dir: import.meta.dirname });\n',
};
const A_PACKAGE: FoundationsTexts = {
  ...LAWFUL,
  manifests: [
    manifest(LOWER, {
      name: '@oaknational/foundations-lower',
      workspaceClass: 'capability-foundations',
      exports: Object.fromEntries(
        ELEMENTS.map((name) => [
          `./${name}`,
          { types: `./dist/${name}/index.d.ts`, import: `./dist/${name}/index.js` },
        ]),
      ),
      scripts: { lint: 'eslint --max-warnings 0 .' },
    }),
  ],
  configurations: [CONFIGURATION],
  workspace: 'packages: [packages/foundations/*]',
  entries: tracked(
    'layers.json',
    'README.md',
    'lower/package.json',
    'lower/README.md',
    'lower/eslint.config.ts',
    'lower/vitest.config.ts',
    'lower/tsconfig.json',
    'lower/tsconfig.build.json',
    'lower/stryker.config.json',
    ...[...ELEMENTS, 'a/a-part'].flatMap((name) => [
      `lower/${name}/index.ts`,
      `lower/${name}/index.unit.test.ts`,
    ]),
  ),
};

/** That package, with more tracked under the foundations. */
function withMore(...paths: readonly string[]): FoundationsTexts {
  return { ...A_PACKAGE, entries: [...A_PACKAGE.entries, ...tracked(...paths)] };
}

/** A package developed with the names given, judged by the tools the validator gives. */
function developedWith(path: string, devDependencies: object) {
  const manifests = [manifest(path, { devDependencies })];
  return checkFoundations({ ...LAWFUL, manifests }, { tools: THE_TOOLS, limits: LIMITS });
}

/** The lawful texts, and a manifest of the lower layer that lists the layer above it. */
const WITH_A_BREACH: FoundationsTexts = {
  ...LAWFUL,
  manifests: [
    ...LAWFUL.manifests,
    manifest(LOWER, { dependencies: { '@oaknational/foundations': 'workspace:*' } }),
  ],
};

describe('checkFoundations', () => {
  it('finds nothing in texts that break no rule', () => {
    expect(checkFoundations(LAWFUL, TERMS)).toStrictEqual([]);
  });

  it('finds nothing in a package at every limit, its elements exported and one in parts', () => {
    expect(checkFoundations(A_PACKAGE, TERMS)).toStrictEqual([]);
  });

  it.each([
    {
      policy: 'how much a folder holds',
      texts: withMore('lower/one-more.json'),
      finding: { rule: 'foundations-folder-at-its-limit', path: 'packages/foundations/lower' },
    },
    {
      policy: 'what an element holds',
      texts: withMore('lower/b/index.mts'),
      finding: { rule: 'foundations-interface-file', path: 'packages/foundations/lower/b' },
    },
    {
      policy: 'what a package exports',
      texts: {
        ...A_PACKAGE,
        entries: A_PACKAGE.entries.filter(({ path }) => !path.includes('/lower/g/')),
      },
      finding: { rule: 'foundations-interface-file', path: LOWER },
    },
    {
      policy: 'which folders are packages',
      texts: withMore('other/a.md'),
      finding: { rule: 'foundations-packages-are-the-list', path: 'packages/foundations/other' },
    },
    {
      policy: 'which packages are registered',
      texts: { ...A_PACKAGE, workspace: 'packages: [agent-tools]' },
      finding: { rule: 'foundations-packages-are-the-list', path: 'packages/foundations/lower' },
    },
    {
      policy: 'how a package is linted',
      texts: { ...A_PACKAGE, configurations: [] },
      finding: { rule: 'foundations-one-configuration', path: CONFIGURATION.path },
    },
  ])('refuses a breach in that package of the policy over $policy', ({ texts, finding }) => {
    expect(checkFoundations(texts, TERMS)).toStrictEqual([expect.objectContaining(finding)]);
  });

  it.each([
    {
      policy: 'what manifests list',
      texts: WITH_A_BREACH,
      finding: { rule: 'foundations-layers-import-downward', path: LOWER },
    },
    {
      policy: 'what tools rest on',
      texts: {
        ...LAWFUL,
        manifests: [
          manifest(TOOL, {
            name: 'a-tool',
            dependencies: { '@oaknational/foundations': 'workspace:*' },
          }),
        ],
      },
      finding: { rule: 'foundations-nothing-leaves', path: TOOL },
    },
    {
      policy: 'the links',
      texts: {
        ...LAWFUL,
        sources: [{ path: SOURCE, content: `'${README}#a-section-it-lacks'` }],
      },
      finding: { rule: 'foundations-read-whole', path: SOURCE },
    },
    {
      policy: 'what is tracked',
      texts: { ...LAWFUL, entries: [{ path: 'packages/foundations/lower', mode: '120000' }] },
      finding: { rule: 'foundations-read-whole', path: 'packages/foundations/lower' },
    },
    {
      policy: 'the overrides',
      texts: { ...LAWFUL, workspace: "overrides:\n  '@oaknational/foundations': '1.0.0'\n" },
      finding: { rule: 'foundations-read-whole', path: 'pnpm-workspace.yaml' },
    },
  ])('refuses a breach of the policy over $policy', ({ texts, finding }) => {
    expect(checkFoundations(texts, TERMS)).toStrictEqual([expect.objectContaining(finding)]);
  });

  it('holds the overrides to the tools it is given', () => {
    const workspace = "overrides:\n  a-tool: 'npm:another@1'\n";
    expect(checkFoundations({ ...LAWFUL, workspace }, TERMS)).toHaveLength(1);
    expect(
      checkFoundations(
        { ...LAWFUL, workspace },
        { tools: { every: [], testSupport: [] }, limits: LIMITS },
      ),
    ).toEqual(
      expect.not.arrayContaining([expect.objectContaining({ path: 'pnpm-workspace.yaml' })]),
    );
  });

  it('passes a package developed with the tools the validator gives, test-support with its own', () => {
    const inEvery = {
      '@oaknational/eslint-plugin-standards': 'workspace:^',
      eslint: '^10.0.0',
      typescript: '^6.0.0',
      vitest: '^5.0.0',
      '@stryker-mutator/core': '^9.0.0',
    };
    const helpers = { ...inEvery, '@oaknational/type-helpers': 'workspace:^' };
    const supportPath = 'packages/foundations/test-support/package.json';
    expect(developedWith(LOWER, inEvery)).toStrictEqual([]);
    expect(developedWith(supportPath, helpers)).toStrictEqual([]);
    expect(developedWith(LOWER, helpers)).toHaveLength(1);
  });

  it('answers a list that is not tracked with that alone, whatever else is wrong', () => {
    expect(checkFoundations({ ...WITH_A_BREACH, layers: undefined }, TERMS)).toStrictEqual([
      { ...NOT_TRACKED, path: LIST },
    ]);
  });

  it('answers a list it refuses with that alone, and says why', () => {
    expect(checkFoundations({ ...WITH_A_BREACH, layers: '[]' }, TERMS)).toStrictEqual([
      {
        rule: 'foundations-read-whole',
        path: LIST,
        what: 'is not a list of layers: it names no layer.',
        cure: "Write a JSON array of the layers' names, from the bottom up, each once.",
      },
    ]);
  });

  it('answers a README that is not tracked once, reads no link, and judges the rest', () => {
    const findings = checkFoundations({ ...WITH_A_BREACH, readme: undefined }, TERMS);
    expect(findings).toHaveLength(2);
    expect(findings).toContainEqual({ ...NOT_TRACKED, path: README });
    expect(findings).toContainEqual(
      expect.objectContaining({ rule: 'foundations-layers-import-downward', path: LOWER }),
    );
  });
});

describe('formatFinding', () => {
  it.each(RULES)(
    'prints a finding of $rule with a link to a section there is',
    ({ rule, link }) => {
      const printed = formatFinding({ rule, path: 'a/path', what: 'is wrong.', cure: 'Mend it.' });
      expect(printed).toBe(`${rule}: a/path is wrong.\n  Mend it. How: ${link}`);
      const sources = [{ path: SOURCE, content: printed }];
      expect(checkFoundations({ ...LAWFUL, sources }, TERMS)).toStrictEqual([]);
    },
  );
});
