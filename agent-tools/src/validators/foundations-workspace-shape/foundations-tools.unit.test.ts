/**
 * Proves the source of `foundations-tools.ts`, over tools and manifests each
 * case writes: a tool of the foundations that is a workspace rests on no
 * foundation, itself or through the workspaces it lists.
 */
import { describe, expect, it } from 'vitest';

import { checkToolsRestOnNoFoundation } from './foundations-tools.js';

const TOOLS = { every: ['a-tool'], testSupport: ['a-helper-tool'] };

const FIELDS = [
  'dependencies',
  'devDependencies',
  'peerDependencies',
  'optionalDependencies',
] as const;

const TOOL_PATH = 'packages/core/a-tool/package.json';
const FOUNDATION = '@oaknational/foundations';

/** The manifest of a package that lists some names in one dependency field. */
function workspace(name: string, listed: readonly string[], field = 'dependencies') {
  return {
    path: `packages/core/${name}/package.json`,
    content: JSON.stringify({
      name,
      [field]: Object.fromEntries(listed.map((entry) => [entry, 'workspace:*'])),
    }),
  };
}

/** The rule, the path and what is wrong, for a tool that reaches a foundation by a chain. */
function rests(path: string, chain: string) {
  return {
    rule: 'foundations-nothing-leaves',
    path,
    what: `is a tool of the foundations and rests on a foundation: ${chain}.`,
  };
}

/** What the policy says of some manifests: the rule, the path and what is wrong. */
function said(...manifests: readonly { path: string; content: string }[]) {
  return checkToolsRestOnNoFoundation(TOOLS, manifests).map(({ rule, path, what }) => ({
    rule,
    path,
    what,
  }));
}

describe('checkToolsRestOnNoFoundation', () => {
  it.each(FIELDS)('refuses a tool that lists a foundation in %s', (field) => {
    expect(said(workspace('a-tool', [FOUNDATION], field))).toEqual([
      rests(TOOL_PATH, `a-tool > ${FOUNDATION}`),
    ]);
  });

  it.each(FIELDS)('refuses a tool that lists, in %s, a workspace that lists one', (field) => {
    expect(
      said(
        workspace('a-tool', ['a-workspace'], field),
        workspace('a-workspace', [FOUNDATION], field),
      ),
    ).toEqual([rests(TOOL_PATH, `a-tool > a-workspace > ${FOUNDATION}`)]);
  });

  it('refuses a tool that lists a package inside the foundations', () => {
    expect(said(workspace('a-tool', [`${FOUNDATION}-parts`]))).toEqual([
      rests(TOOL_PATH, `a-tool > ${FOUNDATION}-parts`),
    ]);
  });

  it('refuses a tool of test-support alone as it does any other', () => {
    expect(said(workspace('a-helper-tool', [FOUNDATION]))).toEqual([
      rests('packages/core/a-helper-tool/package.json', `a-helper-tool > ${FOUNDATION}`),
    ]);
  });

  it('names the shortest chain, once, when there are two', () => {
    expect(
      said(
        workspace('a-tool', ['a-long-way', 'a-short-way']),
        workspace('a-long-way', ['a-step-between']),
        workspace('a-step-between', [FOUNDATION]),
        workspace('a-short-way', [FOUNDATION]),
      ),
    ).toEqual([rests(TOOL_PATH, `a-tool > a-short-way > ${FOUNDATION}`)]);
  });

  it('passes a tool whose workspaces list no foundation', () => {
    expect(
      said(workspace('a-tool', ['a-workspace']), workspace('a-workspace', ['an-npm-package'])),
    ).toEqual([]);
  });

  it('passes a workspace that is no tool', () => {
    expect(said(workspace('a-workspace', [FOUNDATION]))).toEqual([]);
  });

  it('makes nothing of a layer that lists, for development, a workspace that is no tool', () => {
    const layer = {
      path: 'packages/foundations/parts/package.json',
      content: JSON.stringify({
        name: '@oaknational/foundations-parts',
        devDependencies: { 'a-workspace': 'workspace:*' },
      }),
    };

    expect(said(layer, workspace('a-workspace', [FOUNDATION]))).toEqual([]);
  });

  it('ends at workspaces that list each other', () => {
    expect(
      said(workspace('a-tool', ['one']), workspace('one', ['other']), workspace('other', ['one'])),
    ).toEqual([]);
  });

  it('passes over a manifest it cannot read, and judges the rest', () => {
    const unreadable = { path: 'packages/core/a-workspace/package.json', content: '{' };

    expect(said(unreadable, workspace('a-tool', ['a-workspace', FOUNDATION]))).toEqual([
      rests(TOOL_PATH, `a-tool > ${FOUNDATION}`),
    ]);
  });
});
