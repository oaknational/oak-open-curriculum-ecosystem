/**
 * Proves the source of `foundations-gate.ts` with the policies it composes,
 * over texts each case writes: that every policy is called, what a missing or
 * refused list or README stops, and how a finding is printed.
 */
import { describe, expect, it } from 'vitest';

import { checkFoundations, formatFinding, type FoundationsTexts } from './foundations-gate.js';
import { TOOLS as THE_TOOLS } from './foundations-scope.js';

const TOOLS = { every: ['a-tool'], testSupport: ['a-helper-tool'] };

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
  workspace: "overrides:\n  a-package: '1.0.0'\n",
  entries: [
    { path: LIST, mode: '100644' },
    { path: 'a-link', mode: '120000' },
  ],
};

/** A package developed with the names given, judged by the tools the validator gives. */
function developedWith(path: string, devDependencies: object) {
  const manifests = [manifest(path, { devDependencies })];
  return checkFoundations({ ...LAWFUL, manifests }, THE_TOOLS);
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
    expect(checkFoundations(LAWFUL, TOOLS)).toStrictEqual([]);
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
    expect(checkFoundations(texts, TOOLS)).toStrictEqual([expect.objectContaining(finding)]);
  });

  it('holds the overrides to the tools it is given', () => {
    const workspace = "overrides:\n  a-tool: 'npm:another@1'\n";
    expect(checkFoundations({ ...LAWFUL, workspace }, TOOLS)).toHaveLength(1);
    expect(checkFoundations({ ...LAWFUL, workspace }, { every: [], testSupport: [] })).toEqual(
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
    expect(checkFoundations({ ...WITH_A_BREACH, layers: undefined }, TOOLS)).toStrictEqual([
      { ...NOT_TRACKED, path: LIST },
    ]);
  });

  it('answers a list it refuses with that alone, and says why', () => {
    expect(checkFoundations({ ...WITH_A_BREACH, layers: '[]' }, TOOLS)).toStrictEqual([
      {
        rule: 'foundations-read-whole',
        path: LIST,
        what: 'is not a list of layers: it names no layer.',
        cure: "Write a JSON array of the layers' names, from the bottom up, each once.",
      },
    ]);
  });

  it('answers a README that is not tracked once, reads no link, and judges the rest', () => {
    const findings = checkFoundations({ ...WITH_A_BREACH, readme: undefined }, TOOLS);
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
      expect(checkFoundations({ ...LAWFUL, sources }, TOOLS)).toStrictEqual([]);
    },
  );
});
