/**
 * The real estate's adapters point only at files that exist.
 *
 * An adapter, on either surface, carries its skill's body in another directory than the
 * canonical's, so every path the body gives a reader must still work from
 * there. This suite renders both adapters for every canonical in THIS
 * repository's tree (read by reference, as the release-config and
 * dependency-cruiser suites read the real root configs) and holds two
 * things: every relative markdown link, read in each form and through the
 * same fences as the generator reads, resolves to an existing file, and no
 * backticked path climbs with `../`, which the generator leaves as written
 * and which would name a different place from the adapter. A canonical
 * names such a file by its repository-root-relative path instead.
 */
import { posix } from 'node:path';

import { describe, expect, it } from 'vitest';

import { resolveRepoRoot } from '../../src/core/repo-root';
import { relativeLinkTargets } from '../../src/skills-adapter-generate/carried-body-links';
import { linesOutsideCodeFences } from '../../src/skills-adapter-generate/code-fences';
import { discoverCanonicals, renderAdapter } from '../../src/skills-adapter-generate/generator';

import { repoPathExists } from './test-helpers/skills-repo-sandbox';

const PREFIX = 'oak-';
const SURFACE_ROOTS = { claude: '.claude', agents: '.agents' } as const;
const SURFACES = ['claude', 'agents'] as const;
const repoRoot = resolveRepoRoot(import.meta.url, { projectDir: undefined });

/** The relative link paths of an adapter, code aside, each without its fragment. */
function relativeLinkPaths(adapter: string): readonly string[] {
  return relativeLinkTargets(adapter).map((target) => target.split('#')[0] ?? '');
}

interface RenderedAdapter {
  readonly dir: string;
  /** The adapter as the generator would write it. */
  readonly text: string;
}

/** Every canonical's adapter on every surface, as the generator would write it. */
async function renderedAdapters(): Promise<readonly RenderedAdapter[]> {
  const discovery = await discoverCanonicals(repoRoot);
  return discovery.canonicals.flatMap((parsed) =>
    SURFACES.map((surface) => ({
      dir: posix.join(SURFACE_ROOTS[surface], 'skills', `${PREFIX}${parsed.id}`),
      text: renderAdapter(parsed, PREFIX, surface),
    })),
  );
}

describe('the adapters of this repository’s skills, on both surfaces', () => {
  it('are rendered from a complete, non-empty estate', async () => {
    const discovery = await discoverCanonicals(repoRoot);

    expect(discovery.skipped).toEqual([]);
    expect(discovery.canonicals.length).toBeGreaterThan(0);
  });

  it('link only to files that exist', async () => {
    const adapters = await renderedAdapters();

    const broken = adapters.flatMap((adapter) =>
      relativeLinkPaths(adapter.text)
        .filter((path) => !repoPathExists(repoRoot, posix.normalize(posix.join(adapter.dir, path))))
        .map((path) => `${adapter.dir}: ${path}`),
    );

    expect(broken).toEqual([]);
  });

  it('carry no backticked path that climbs with ../ outside fenced code', async () => {
    const adapters = await renderedAdapters();

    const climbing = adapters.flatMap((adapter) =>
      linesOutsideCodeFences(adapter.text)
        .flatMap((line) => [...line.matchAll(/`\.\.\/[^`]*`/gu)].map((match) => match[0]))
        .map((path) => `${adapter.dir}: ${path}`),
    );

    expect(climbing).toEqual([]);
  });
});
