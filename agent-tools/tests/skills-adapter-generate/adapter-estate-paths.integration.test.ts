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
 *
 * The markdown files carried beside an adapter (`references/` and the other
 * supporting directories) sit at another depth than their canonicals too,
 * so the link half holds for them as well: each is read from its canonical
 * and given the content the generator would write. A link to the adapter's
 * own skill file, or to a file carried beside it, names a file the
 * generator writes; it is held to exist by the canonical it is written
 * from, so the suite reads no generated file.
 */
import { dirname, join, posix } from 'node:path';

import { describe, expect, it } from 'vitest';

import { resolveRepoRoot } from '../../src/core/repo-root';
import {
  collectCarriedFiles,
  realCarriageReadFs,
} from '../../src/skills-adapter-generate/carriage';
import { relativeLinkTargets } from '../../src/skills-adapter-generate/carried-body-links';
import { carriedContentFor } from '../../src/skills-adapter-generate/carried-file-links';
import { linesOutsideCodeFences } from '../../src/skills-adapter-generate/code-fences';
import { discoverCanonicals, renderAdapter } from '../../src/skills-adapter-generate/generator';

import { readRepoBytes, repoPathExists } from './test-helpers/skills-repo-sandbox';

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

interface CarriedMarkdown {
  /** The carried file's path in the adapter, relative to the repository root. */
  readonly path: string;
  /** The file as the generator would write it. */
  readonly text: string;
  /** The adapter's directory and the canonical's, relative to the repository root. */
  readonly adapterDir: string;
  readonly canonicalDir: string;
  readonly canonicalFilename: string;
}

/** Every markdown file carried beside every adapter, with the content the generator would write. */
async function carriedMarkdownFiles(): Promise<readonly CarriedMarkdown[]> {
  const discovery = await discoverCanonicals(repoRoot);
  const carried: CarriedMarkdown[] = [];
  for (const parsed of discovery.canonicals) {
    const canonicalDir = posix.join('.agent', 'skills', parsed.relativeDir);
    const files = await collectCarriedFiles(dirname(parsed.canonicalPath), realCarriageReadFs);
    for (const surface of SURFACES) {
      const adapterDir = posix.join(SURFACE_ROOTS[surface], 'skills', `${PREFIX}${parsed.id}`);
      const content = carriedContentFor(parsed, PREFIX, surface);
      for (const relativePath of files.files.filter((file) => file.endsWith('.md'))) {
        const canonical = readRepoBytes(repoRoot, join(canonicalDir, relativePath));
        carried.push({
          path: posix.join(adapterDir, relativePath),
          text: new TextDecoder().decode(content(relativePath, canonical ?? new Uint8Array())),
          adapterDir,
          canonicalDir,
          canonicalFilename: parsed.canonicalFilename,
        });
      }
    }
  }
  return carried;
}

/** The repository file that stands behind a path a carried file links: the canonical for the adapter's skill file, the canonical copy for a file carried beside it, the path itself otherwise. */
function fileBehind(linked: string, carried: CarriedMarkdown): string {
  if (linked === posix.join(carried.adapterDir, 'SKILL.md')) {
    return posix.join(carried.canonicalDir, carried.canonicalFilename);
  }
  return linked.startsWith(`${carried.adapterDir}/`)
    ? posix.join(carried.canonicalDir, posix.relative(carried.adapterDir, linked))
    : linked;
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

  it('carry markdown files beside them that link only to files that exist', async () => {
    const carried = await carriedMarkdownFiles();

    const broken = carried.flatMap((file) =>
      relativeLinkPaths(file.text)
        .filter((path) => {
          const linked = posix.normalize(posix.join(posix.dirname(file.path), path));
          return !repoPathExists(repoRoot, fileBehind(linked, file));
        })
        .map((path) => `${file.path}: ${path}`),
    );

    expect(carried.length).toBeGreaterThan(0);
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
