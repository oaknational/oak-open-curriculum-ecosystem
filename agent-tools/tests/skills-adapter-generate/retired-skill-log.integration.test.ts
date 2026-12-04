/**
 * A retired skill's log: a folder under the skills root that holds nothing
 * but the use log's directory. The topology
 * walker and adapter discovery run over literal trees; each test proves what
 * the walk reports for such a folder, and what it still reports beside it.
 */
import { sep } from 'node:path';

import { describe, expect, it } from 'vitest';

import {
  discoverCanonicals,
  type DiscoveryFs,
} from '../../src/skills-adapter-generate/discovery.js';
import {
  SKILL_LOGS_DIRECTORY,
  walkSkillTree,
  type SkillTreeProbe,
} from '../../src/skills-adapter-generate/skill-tree-walk.js';

/** A probe over a literal tree: child directory names by directory, the directories holding a canonical, and the ones holding any other file. */
const fakeProbe = (
  children: ReadonlyMap<string, readonly string[]>,
  canonicals: ReadonlySet<string>,
  withFiles: ReadonlySet<string> = new Set(),
): SkillTreeProbe => ({
  async holdsAnyFile(relativeDir) {
    return withFiles.has(relativeDir);
  },
  async listChildDirectories(relativeDir) {
    return children.get(relativeDir) ?? [];
  },
  async hasCanonical(relativeDir) {
    return canonicals.has(relativeDir);
  },
});

/** What one walk reported, by handler. */
interface WalkReport {
  readonly canonicals: string[];
  readonly deadEnds: string[];
  readonly retiredLogs: string[];
}

async function walk(probe: SkillTreeProbe): Promise<WalkReport> {
  const report: WalkReport = { canonicals: [], deadEnds: [], retiredLogs: [] };
  await walkSkillTree(probe, {
    onCanonical: (relativeDir) => {
      report.canonicals.push(relativeDir);
    },
    onDeadEnd: (relativeDir) => {
      report.deadEnds.push(relativeDir);
    },
    onRetiredLog: (relativeDir) => {
      report.retiredLogs.push(relativeDir);
    },
  });
  return report;
}

describe('walkSkillTree over a retired skill log', () => {
  it.each([
    ['at the root', 'retired', [['', ['retired']]]],
    [
      'under a concern',
      'fam/retired',
      [
        ['', ['fam']],
        ['fam', ['retired']],
      ],
    ],
    [
      'at the closed third tier',
      'fam/dom/retired',
      [
        ['', ['fam']],
        ['fam', ['dom']],
        ['fam/dom', ['retired']],
      ],
    ],
  ] as const)(
    'reports a folder holding only the log %s as a retired log, never as a dead end',
    async (_where, relativeDir, tree) => {
      const probe = fakeProbe(
        new Map<string, readonly string[]>([...tree, [relativeDir, [SKILL_LOGS_DIRECTORY]]]),
        new Set(),
      );

      const report = await walk(probe);

      expect(report).toEqual({ canonicals: [], deadEnds: [], retiredLogs: [relativeDir] });
    },
  );

  it.each([
    ['a flat skill', 'flat', [['', ['flat']]]],
    [
      'a concern member',
      'fam/member',
      [
        ['', ['fam']],
        ['fam', ['member']],
      ],
    ],
  ] as const)(
    'reports %s that holds the log beside a file as a dead end: its canonical is gone, misnamed or unreadable',
    async (_what, relativeDir, tree) => {
      const probe = fakeProbe(
        new Map<string, readonly string[]>([...tree, [relativeDir, [SKILL_LOGS_DIRECTORY]]]),
        new Set(),
        new Set([relativeDir]),
      );

      const report = await walk(probe);

      expect(report).toEqual({ canonicals: [], deadEnds: [relativeDir], retiredLogs: [] });
    },
  );

  it('still reports a third-tier folder with any other content as a dead end', async () => {
    const probe = fakeProbe(
      new Map([
        ['', ['fam']],
        ['fam', ['dom']],
        ['fam/dom', ['hollow', 'mixed']],
        ['fam/dom/mixed', [SKILL_LOGS_DIRECTORY, 'other']],
      ]),
      new Set(),
    );

    const report = await walk(probe);

    expect(report).toEqual({
      canonicals: [],
      deadEnds: ['fam/dom/hollow', 'fam/dom/mixed'],
      retiredLogs: [],
    });
  });

  it('walks a folder that holds the log beside a skill as the concern it is', async () => {
    const probe = fakeProbe(
      new Map([
        ['', ['fam']],
        ['fam', [SKILL_LOGS_DIRECTORY, 'member']],
      ]),
      new Set(['fam/member']),
    );

    const report = await walk(probe);

    expect(report).toEqual({
      canonicals: ['fam/member'],
      deadEnds: [`fam/${SKILL_LOGS_DIRECTORY}`],
      retiredLogs: [],
    });
  });
});

/** The host's path form as the forward-slash form the literal tree below is written in. */
const posixPath = (hostPath: string): string => hostPath.split(sep).join('/');

describe('discoverCanonicals beside a retired skill log', () => {
  const ROOT = '/repo/.agent/skills';
  const canonicalBody = '---\nname: x\ndescription: A canonical skill.\n---\n\nbody\n';

  const discoveryFs = (
    dirs: ReadonlyMap<string, readonly string[]>,
    canonicals: ReadonlySet<string>,
    withFiles: ReadonlySet<string>,
  ): DiscoveryFs => ({
    async listSubdirectoryNames(path) {
      return dirs.get(posixPath(path)) ?? [];
    },
    async readFileOrUndefined(path) {
      return canonicals.has(posixPath(path)) ? canonicalBody : undefined;
    },
    async holdsAnyFile(path) {
      return withFiles.has(posixPath(path));
    },
  });

  it('skips, with the reason, a skill folder that holds its log and a misnamed canonical', async () => {
    const dirs = new Map<string, readonly string[]>([
      [ROOT, ['flat-one', 'misnamed']],
      [`${ROOT}/flat-one`, [SKILL_LOGS_DIRECTORY]],
      [`${ROOT}/misnamed`, [SKILL_LOGS_DIRECTORY]],
    ]);

    const outcome = await discoverCanonicals(
      '/repo',
      discoveryFs(
        dirs,
        new Set([`${ROOT}/flat-one/SKILL-CANONICAL.md`]),
        new Set([`${ROOT}/flat-one`, `${ROOT}/misnamed`]),
      ),
    );

    expect(outcome.canonicals.map((canonical) => canonical.relativeDir)).toEqual(['flat-one']);
    expect(outcome.skipped).toEqual([
      { relativeDir: 'misnamed', reason: 'no readable SKILL-CANONICAL.md at any ratified tier' },
    ]);
  });

  it('neither discovers nor skips a folder that holds only the log', async () => {
    const dirs = new Map<string, readonly string[]>([
      [ROOT, ['flat-one', 'renamed-away', 'fam']],
      [`${ROOT}/renamed-away`, [SKILL_LOGS_DIRECTORY]],
      [`${ROOT}/fam`, ['good', 'moved-out']],
      [`${ROOT}/fam/moved-out`, [SKILL_LOGS_DIRECTORY]],
    ]);
    const canonicals = new Set([
      `${ROOT}/flat-one/SKILL-CANONICAL.md`,
      `${ROOT}/fam/good/SKILL-CANONICAL.md`,
    ]);
    const outcome = await discoverCanonicals('/repo', discoveryFs(dirs, canonicals, new Set()));

    expect(outcome.canonicals.map((canonical) => canonical.relativeDir)).toEqual([
      'flat-one',
      'fam/good',
    ]);
    expect(outcome.skipped).toEqual([]);
  });
});
