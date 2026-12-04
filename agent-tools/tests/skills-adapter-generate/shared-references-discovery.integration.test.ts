/**
 * The shared references folder under the skills root: documents several
 * skills read, in a root directory that holds no skill. Discovery, the
 * topology walker and frontmatter parsing run together over a literal tree.
 */
import { sep } from 'node:path';

import { describe, expect, it } from 'vitest';

import {
  discoverCanonicals,
  type DiscoveryFs,
} from '../../src/skills-adapter-generate/discovery.js';

const ROOT = '/repo/.agent/skills';
const canonicalBody = '---\nname: x\ndescription: A canonical skill.\n---\n\nbody\n';

/** The host's path form as the forward-slash form the literal trees below are written in. */
const posixPath = (hostPath: string): string => hostPath.split(sep).join('/');

/** A discovery filesystem fake over a literal directory tree and the canonical files present. */
const fakeDiscoveryFs = (
  dirs: ReadonlyMap<string, readonly string[]>,
  canonicals: ReadonlySet<string>,
): DiscoveryFs => ({
  async listSubdirectoryNames(path) {
    return dirs.get(posixPath(path)) ?? [];
  },
  async readFileOrUndefined(path) {
    return canonicals.has(posixPath(path)) ? canonicalBody : undefined;
  },
  async holdsAnyFile() {
    return true;
  },
});

describe('discoverCanonicals with a shared references folder', () => {
  it('admits the folder at the root when it holds files only', async () => {
    const fs = fakeDiscoveryFs(
      new Map([[ROOT, ['flat-one', 'references']]]),
      new Set([`${ROOT}/flat-one/SKILL-CANONICAL.md`]),
    );

    const outcome = await discoverCanonicals('/repo', fs);

    expect(outcome.canonicals.map((c) => c.id)).toEqual(['flat-one']);
    expect(outcome.skipped).toEqual([]);
  });

  it('admits subfolders of files inside it', async () => {
    const fs = fakeDiscoveryFs(
      new Map([
        [ROOT, ['flat-one', 'references']],
        [`${ROOT}/references`, ['grouped']],
      ]),
      new Set([`${ROOT}/flat-one/SKILL-CANONICAL.md`]),
    );

    const outcome = await discoverCanonicals('/repo', fs);

    expect(outcome.canonicals.map((c) => c.id)).toEqual(['flat-one']);
    expect(outcome.skipped).toEqual([]);
  });

  it.each([
    ['at its top', 'references'],
    ['one level down', 'references/stray'],
    ['two levels down', 'references/group/stray'],
  ])('refuses a canonical placed inside the folder, %s', async (_where, relativeDir) => {
    const fs = fakeDiscoveryFs(
      new Map([
        [ROOT, ['references']],
        [`${ROOT}/references`, ['stray', 'group']],
        [`${ROOT}/references/group`, ['stray']],
      ]),
      new Set([`${ROOT}/${relativeDir}/SKILL-CANONICAL.md`]),
    );

    const outcome = await discoverCanonicals('/repo', fs);

    expect(outcome.canonicals).toEqual([]);
    expect(outcome.skipped.map((s) => s.relativeDir)).toEqual([relativeDir]);
    expect(outcome.skipped[0]?.reason).toContain('shared references folder');
  });

  it('reserves the name at the root only: a references directory under a concern is still skipped', async () => {
    const fs = fakeDiscoveryFs(
      new Map([
        [ROOT, ['fam']],
        [`${ROOT}/fam`, ['good', 'references']],
      ]),
      new Set([`${ROOT}/fam/good/SKILL-CANONICAL.md`]),
    );

    const outcome = await discoverCanonicals('/repo', fs);

    expect(outcome.canonicals.map((c) => c.id)).toEqual(['good']);
    expect(outcome.skipped.map((s) => s.relativeDir)).toEqual(['fam/references']);
  });
});
