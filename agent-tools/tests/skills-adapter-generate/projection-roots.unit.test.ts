import { sep } from 'node:path';

import { describe, expect, it } from 'vitest';

import { carriedBodyMarkerLine } from '../../src/skills-adapter-generate/adapter-stub';
import type { CarriageReadFs, FsRead } from '../../src/skills-adapter-generate/carriage-fs';
import { checkAdapters, type CheckerFs } from '../../src/skills-adapter-generate/checker';
import { findStaleProjectionEntries } from '../../src/skills-adapter-generate/projection-roots';

const ok = <T>(value: T): FsRead<T> => ({ kind: 'ok', value });

// The product joins with the HOST separator (correct for real fs access);
// this fake compares in POSIX form for readability, so every incoming path
// normalises first.
const posixPath = (hostPath: string): string => hostPath.split(sep).join('/');

/**
 * Seam fake modelling one entry at one projection root whose SKILL.md
 * exists (entryKind: file) but whose content read fails — the
 * cannot-classify state the sweep must surface as a failure, never
 * certify or delete over. All other seam reads model an empty, healthy
 * tree.
 */
function makeUnreadableStubFs(unreadableStubPath: string): CarriageReadFs {
  return {
    async listSubdirectoryNames(path) {
      return ok(posixPath(path).endsWith('/.claude/skills') ? ['oak-broken'] : []);
    },
    async listFileNames() {
      return ok([]);
    },
    async listOtherEntryNames() {
      return ok([]);
    },
    async readFileBytesOrUndefined(path) {
      if (posixPath(path) === unreadableStubPath) {
        return { kind: 'failure', message: `cannot read ${path}: EACCES` };
      }
      return ok(undefined);
    },
    async entryKind(path) {
      if (posixPath(path) === unreadableStubPath) {
        return ok('file' as const);
      }
      return ok('absent' as const);
    },
    async isExecutableOrUndefined() {
      return ok(undefined);
    },
    async resolveRealPath(path) {
      return ok(path);
    },
  };
}

describe('findStaleProjectionEntries — the cannot-classify arm', () => {
  it('surfaces an unreadable stub as a failure and reports NOTHING stale: no verdict over an unobserved entry', async () => {
    const repoRoot = '/repo';
    const fs = makeUnreadableStubFs('/repo/.claude/skills/oak-broken/SKILL.md');

    const sweep = await findStaleProjectionEntries({
      repoRoot,
      projections: [
        {
          canonicalRef: 'structured-inquiry/SKILL-CANONICAL.md',
          expectedName: 'oak-structured-inquiry',
        },
      ],
      fs,
    });

    expect(sweep.stale).toEqual([]);
    expect(sweep.failures.some((message) => /EACCES/.test(message))).toBe(true);
  });

  it('composes into the checker as a refusal: the run cannot certify the surface it could not observe', async () => {
    const repoRoot = '/repo';
    const canonicalPath = `${repoRoot}/.agent/skills/structured-inquiry/SKILL-CANONICAL.md`;
    const canonicalBody =
      '---\nname: structured-inquiry\ndescription: A skill.\n---\n\n# Parallax\n\nBody.\n';
    const base = makeUnreadableStubFs(`${repoRoot}/.claude/skills/oak-broken/SKILL.md`);
    const fs: CheckerFs = {
      ...base,
      async listSubdirectoryNames(path) {
        if (posixPath(path).endsWith('/.agent/skills')) {
          return ok(['structured-inquiry']);
        }
        return base.listSubdirectoryNames(path);
      },
      async readFileOrUndefined(path) {
        return posixPath(path) === canonicalPath ? canonicalBody : undefined;
      },
    };

    const result = await checkAdapters({ repoRoot, prefix: 'oak-' }, fs);

    expect(result.stale).toEqual([]);
    expect(result.refused.some((message) => /EACCES/.test(message))).toBe(true);
  });
});

/**
 * Seam fake modelling one readable entry at the Claude projection root; every
 * other read models an empty, healthy tree.
 */
function makeOneEntryFs(entryName: string, skillFileText: string): CarriageReadFs {
  const skillFilePath = `/repo/.claude/skills/${entryName}/SKILL.md`;
  return {
    ...makeUnreadableStubFs(skillFilePath),
    async listSubdirectoryNames(path) {
      return ok(posixPath(path).endsWith('/.claude/skills') ? [entryName] : []);
    },
    async readFileBytesOrUndefined(path) {
      return ok(
        posixPath(path) === skillFilePath ? new TextEncoder().encode(skillFileText) : undefined,
      );
    },
  };
}

describe('findStaleProjectionEntries — a Claude adapter that carries its skill’s body', () => {
  const carried = `---\nname: oak-gone\ndescription: A skill.\n---\n\n${carriedBodyMarkerLine('gone/SKILL-CANONICAL.md')}\n\n# Gone\n\nThe whole method.\n`;

  it('is stale once its canonical is gone: the marker keeps it in the sweep’s reach', async () => {
    const sweep = await findStaleProjectionEntries({
      repoRoot: '/repo',
      projections: [{ canonicalRef: 'kept/SKILL-CANONICAL.md', expectedName: 'oak-kept' }],
      fs: makeOneEntryFs('oak-gone', carried),
    });

    expect(sweep.failures).toEqual([]);
    expect(sweep.stale.map(posixPath)).toEqual(['/repo/.claude/skills/oak-gone']);
  });

  it('is not stale while its canonical is still projected under that name', async () => {
    const sweep = await findStaleProjectionEntries({
      repoRoot: '/repo',
      projections: [{ canonicalRef: 'gone/SKILL-CANONICAL.md', expectedName: 'oak-gone' }],
      fs: makeOneEntryFs('oak-gone', carried),
    });

    expect(sweep.stale).toEqual([]);
  });
});
