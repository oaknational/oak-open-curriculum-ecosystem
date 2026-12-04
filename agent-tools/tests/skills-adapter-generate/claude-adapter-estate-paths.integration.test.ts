/**
 * The real estate's Claude adapters point only at files that exist.
 *
 * A Claude adapter carries its skill's body in another directory than the
 * canonical's, so every path the body gives a reader must still work from
 * there. This suite renders the Claude adapter for every canonical in THIS
 * repository's tree (read by reference, as the release-config and
 * dependency-cruiser suites read the real root configs) and holds two
 * things: every relative markdown link resolves to an existing file, and no
 * backticked path climbs with `../`, which the generator leaves as written
 * and which would name a different place from the adapter. A canonical
 * names such a file by its repository-root-relative path instead.
 */
import { posix } from 'node:path';

import { describe, expect, it } from 'vitest';

import { resolveRepoRoot } from '../../src/core/repo-root';
import { discoverCanonicals, renderAdapter } from '../../src/skills-adapter-generate/generator';

import { repoPathExists } from './test-helpers/skills-repo-sandbox';

const PREFIX = 'oak-';
const repoRoot = resolveRepoRoot(import.meta.url, { projectDir: undefined });

/** The lines of an adapter that sit outside fenced code, a fence being any line that starts with three backticks or tildes. */
function linesOutsideFences(adapter: string): readonly string[] {
  let fenced = false;
  return adapter.split('\n').filter((line) => {
    const isFenceLine = /^\s*(?:```|~~~)/u.test(line);
    fenced = isFenceLine ? !fenced : fenced;
    return !fenced && !isFenceLine;
  });
}

/** The relative link targets on a line, inline code aside, each without its fragment. */
function relativeLinkPaths(line: string): readonly string[] {
  return [...line.replaceAll(/`[^`]*`/gu, '').matchAll(/\]\(([^)\s]+)\)/gu)]
    .map((match) => match[1] ?? '')
    .filter((target) => !/^(?:#|\/|<|[A-Za-z][A-Za-z0-9+.-]*:)/u.test(target))
    .map((target) => target.split('#')[0] ?? '');
}

interface RenderedAdapter {
  readonly dir: string;
  readonly lines: readonly string[];
}

async function renderedClaudeAdapters(): Promise<readonly RenderedAdapter[]> {
  const discovery = await discoverCanonicals(repoRoot);
  return discovery.canonicals.map((parsed) => ({
    dir: posix.join('.claude', 'skills', `${PREFIX}${parsed.id}`),
    lines: linesOutsideFences(renderAdapter(parsed, PREFIX, 'claude')),
  }));
}

describe('the Claude adapters of this repository’s skills', () => {
  it('are rendered from a complete, non-empty estate', async () => {
    const discovery = await discoverCanonicals(repoRoot);

    expect(discovery.skipped).toEqual([]);
    expect(discovery.canonicals.length).toBeGreaterThan(0);
  });

  it('link only to files that exist', async () => {
    const adapters = await renderedClaudeAdapters();

    const broken = adapters.flatMap((adapter) =>
      adapter.lines
        .flatMap(relativeLinkPaths)
        .filter((path) => !repoPathExists(repoRoot, posix.normalize(posix.join(adapter.dir, path))))
        .map((path) => `${adapter.dir}: ${path}`),
    );

    expect(broken).toEqual([]);
  });

  it('carry no backticked path that climbs with ../ outside fenced code', async () => {
    const adapters = await renderedClaudeAdapters();

    const climbing = adapters.flatMap((adapter) =>
      adapter.lines
        .flatMap((line) => [...line.matchAll(/`\.\.\/[^`]*`/gu)].map((match) => match[0]))
        .map((path) => `${adapter.dir}: ${path}`),
    );

    expect(climbing).toEqual([]);
  });
});
