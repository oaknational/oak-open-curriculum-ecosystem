import { describe, expect, it } from 'vitest';

import { checkAdapters, type CheckerFs } from '../../src/skills-adapter-generate/checker';
import { type ParsedCanonical } from '../../src/skills-adapter-generate/discovery';
import {
  adapterTargetPath,
  discoverCanonicals,
  generateExitCode,
  renderAdapter,
  type AdapterSurface,
} from '../../src/skills-adapter-generate/generator';

import { earlierStubPointerLine } from './test-helpers/earlier-stub';
import { asDiscovery, makeFs, makeTreeFs, posixPath } from './test-helpers/in-memory-checker-fs';

const canonicalBody = '---\nname: x\ndescription: A canonical skill.\n---\n\nbody\n';

describe('discoverCanonicals', () => {
  const repoRoot = '/repo';

  it('discovers flat individuals and concern-tier members together', async () => {
    const fs = makeTreeFs(
      new Map([
        ['/repo/.agent/skills', ['flat-one', 'fam']],
        ['/repo/.agent/skills/fam', ['member-a', 'member-b']],
      ]),
      new Map([
        ['/repo/.agent/skills/flat-one/SKILL-CANONICAL.md', canonicalBody],
        ['/repo/.agent/skills/fam/member-a/SKILL-CANONICAL.md', canonicalBody],
        ['/repo/.agent/skills/fam/member-b/SKILL-CANONICAL.md', canonicalBody],
      ]),
    );

    const outcome = await discoverCanonicals(repoRoot, asDiscovery(fs));

    expect(outcome.skipped).toEqual([]);
    expect(outcome.duplicates).toEqual([]);
    expect(outcome.canonicals.map((c) => [c.id, c.relativeDir])).toEqual([
      ['flat-one', 'flat-one'],
      ['member-a', 'fam/member-a'],
      ['member-b', 'fam/member-b'],
    ]);
  });

  it('holds each canonical’s body: the text below its frontmatter, as written', async () => {
    const fs = makeFs(
      new Map([
        [
          '/repo/.agent/skills/flat-one/SKILL-CANONICAL.md',
          '---\nname: x\ndescription: A canonical skill.\n---\n\n# Flat One\n\n---\n\nAfter a rule.\n',
        ],
      ]),
    );

    const outcome = await discoverCanonicals(repoRoot, asDiscovery(fs));

    expect(outcome.canonicals.map((c) => c.body)).toEqual([
      '\n# Flat One\n\n---\n\nAfter a rule.\n',
    ]);
  });

  it('skips a root directory that is neither a skill nor a concern tier', async () => {
    const fs = makeTreeFs(new Map([['/repo/.agent/skills', ['neither']]]), new Map());

    const outcome = await discoverCanonicals(repoRoot, asDiscovery(fs));

    expect(outcome.canonicals).toEqual([]);
    expect(outcome.skipped).toHaveLength(1);
    expect(outcome.skipped[0]?.relativeDir).toBe('neither');
    expect(outcome.skipped[0]?.reason).toContain('no readable SKILL-CANONICAL.md');
  });

  it('skips a concern member directory without a readable canonical', async () => {
    const fs = makeTreeFs(
      new Map([
        ['/repo/.agent/skills', ['fam']],
        ['/repo/.agent/skills/fam', ['good', 'hollow']],
      ]),
      new Map([['/repo/.agent/skills/fam/good/SKILL-CANONICAL.md', canonicalBody]]),
    );

    const outcome = await discoverCanonicals(repoRoot, asDiscovery(fs));

    expect(outcome.canonicals.map((c) => c.id)).toEqual(['good']);
    expect(outcome.skipped).toHaveLength(1);
    expect(outcome.skipped[0]?.relativeDir).toBe('fam/hollow');
    expect(outcome.skipped[0]?.reason).toContain('no readable SKILL-CANONICAL.md');
  });

  it('discovers a domain-tier member under a concern (concern/domain/skill)', async () => {
    const fs = makeTreeFs(
      new Map([
        ['/repo/.agent/skills', ['domain-craft']],
        ['/repo/.agent/skills/domain-craft', ['ui-design']],
        ['/repo/.agent/skills/domain-craft/ui-design', ['skill-x']],
      ]),
      new Map([
        ['/repo/.agent/skills/domain-craft/ui-design/skill-x/SKILL-CANONICAL.md', canonicalBody],
      ]),
    );

    const outcome = await discoverCanonicals(repoRoot, asDiscovery(fs));

    expect(outcome.skipped).toEqual([]);
    expect(outcome.canonicals.map((c) => [c.id, c.relativeDir])).toEqual([
      ['skill-x', 'domain-craft/ui-design/skill-x'],
    ]);
  });

  it('discovers direct concern members and domain-tier members side by side', async () => {
    const fs = makeTreeFs(
      new Map([
        ['/repo/.agent/skills', ['domain-craft']],
        ['/repo/.agent/skills/domain-craft', ['direct-member', 'ui-design']],
        ['/repo/.agent/skills/domain-craft/ui-design', ['skill-x']],
      ]),
      new Map([
        ['/repo/.agent/skills/domain-craft/direct-member/SKILL-CANONICAL.md', canonicalBody],
        ['/repo/.agent/skills/domain-craft/ui-design/skill-x/SKILL-CANONICAL.md', canonicalBody],
      ]),
    );

    const outcome = await discoverCanonicals(repoRoot, asDiscovery(fs));

    expect(outcome.skipped).toEqual([]);
    expect(outcome.canonicals.map((c) => [c.id, c.relativeDir])).toEqual([
      ['direct-member', 'domain-craft/direct-member'],
      ['skill-x', 'domain-craft/ui-design/skill-x'],
    ]);
  });

  it('skips a domain member directory without a readable canonical', async () => {
    const fs = makeTreeFs(
      new Map([
        ['/repo/.agent/skills', ['domain-craft']],
        ['/repo/.agent/skills/domain-craft', ['ui-design']],
        ['/repo/.agent/skills/domain-craft/ui-design', ['good', 'hollow']],
      ]),
      new Map([
        ['/repo/.agent/skills/domain-craft/ui-design/good/SKILL-CANONICAL.md', canonicalBody],
      ]),
    );

    const outcome = await discoverCanonicals(repoRoot, asDiscovery(fs));

    expect(outcome.canonicals.map((c) => c.id)).toEqual(['good']);
    expect(outcome.skipped).toHaveLength(1);
    expect(outcome.skipped[0]?.relativeDir).toBe('domain-craft/ui-design/hollow');
    expect(outcome.skipped[0]?.reason).toContain('no readable SKILL-CANONICAL.md');
  });

  it('never walks deeper than the domain tier — a fourth level is content no harness can summon', async () => {
    const fs = makeTreeFs(
      new Map([
        ['/repo/.agent/skills', ['fam']],
        ['/repo/.agent/skills/fam', ['dom']],
        ['/repo/.agent/skills/fam/dom', ['too-deep']],
        ['/repo/.agent/skills/fam/dom/too-deep', ['deeper']],
      ]),
      new Map([['/repo/.agent/skills/fam/dom/too-deep/deeper/SKILL-CANONICAL.md', canonicalBody]]),
    );

    const outcome = await discoverCanonicals(repoRoot, asDiscovery(fs));

    expect(outcome.canonicals).toEqual([]);
    expect(outcome.skipped).toHaveLength(1);
    expect(outcome.skipped[0]?.relativeDir).toBe('fam/dom/too-deep');
    expect(outcome.skipped[0]?.reason).toContain('no readable SKILL-CANONICAL.md');
  });

  it('reports duplicate leaf ids across shapes — the flat adapter namespace must stay injective', async () => {
    const fs = makeTreeFs(
      new Map([
        ['/repo/.agent/skills', ['member-a', 'fam']],
        ['/repo/.agent/skills/fam', ['member-a']],
      ]),
      new Map([
        ['/repo/.agent/skills/member-a/SKILL-CANONICAL.md', canonicalBody],
        ['/repo/.agent/skills/fam/member-a/SKILL-CANONICAL.md', canonicalBody],
      ]),
    );

    const outcome = await discoverCanonicals(repoRoot, asDiscovery(fs));

    expect(outcome.duplicates).toEqual(['member-a']);
  });

  it('skips a skill directory whose canonical fails frontmatter parsing', async () => {
    const fs = makeTreeFs(
      new Map([['/repo/.agent/skills', ['broken']]]),
      new Map([['/repo/.agent/skills/broken/SKILL-CANONICAL.md', '# No frontmatter\n']]),
    );

    const outcome = await discoverCanonicals(repoRoot, asDiscovery(fs));

    expect(outcome.canonicals).toEqual([]);
    expect(outcome.skipped).toEqual([
      { relativeDir: 'broken', reason: 'no YAML frontmatter fence' },
    ]);
  });

  it('loses a skill whose frontmatter the specification refuses, and names the field', async () => {
    // The realistic author error: an unquoted version number, which YAML
    // reads as a number and the spec's string→string metadata map refuses.
    // A missing fence would be skipped by a lenient parse too; this fixture
    // discriminates.
    const fs = makeTreeFs(
      new Map([['/repo/.agent/skills', ['broken']]]),
      new Map([
        [
          '/repo/.agent/skills/broken/SKILL-CANONICAL.md',
          '---\nname: broken\ndescription: A skill.\nmetadata:\n  version: 1.0\n---\n\nbody\n',
        ],
      ]),
    );

    const outcome = await discoverCanonicals(repoRoot, asDiscovery(fs));

    expect(outcome.canonicals).toEqual([]);
    expect(outcome.skipped).toHaveLength(1);
    expect(outcome.skipped[0]?.relativeDir).toBe('broken');
    expect(outcome.skipped[0]?.reason).toContain('metadata.version');
  });

  it('carries the spec-portable fields through discovery onto the parsed canonical', async () => {
    const fs = makeTreeFs(
      new Map([['/repo/.agent/skills', ['carrier']]]),
      new Map([
        [
          '/repo/.agent/skills/carrier/SKILL-CANONICAL.md',
          '---\nname: carrier\nclassification: active\ndescription: A skill.\ncompatibility: Requires jq.\nmetadata:\n  owned: "true"\n---\n\nbody\n',
        ],
      ]),
    );

    const outcome = await discoverCanonicals(repoRoot, asDiscovery(fs));

    expect(outcome.canonicals[0]?.frontmatter).toEqual({
      name: 'carrier',
      description: 'A skill.',
      compatibility: 'Requires jq.',
      metadata: { owned: 'true' },
    });
  });
});

describe('checkAdapters over a concern tier', () => {
  it('reports concern member adapters missing at their flat target paths', async () => {
    const fs = makeTreeFs(
      new Map([
        ['/repo/.agent/skills', ['fam']],
        ['/repo/.agent/skills/fam', ['member-a']],
      ]),
      new Map([['/repo/.agent/skills/fam/member-a/SKILL-CANONICAL.md', canonicalBody]]),
    );

    const result = await checkAdapters({ repoRoot: '/repo', prefix: 'oak-' }, fs);

    expect(result.missing).toEqual([
      adapterTargetPath('/repo', 'oak-', 'member-a', 'claude'),
      adapterTargetPath('/repo', 'oak-', 'member-a', 'agents'),
    ]);
  });
});

/** The two-line stub an earlier run wrote for the sample skill. */
const earlierStub = (surfaceLabel: string): string =>
  `---\nname: oak-sample\ndescription: A sample canonical skill.\n---\n\n# Sample (${surfaceLabel})\n\n${earlierStubPointerLine('sample/SKILL-CANONICAL.md')}\n`;

describe('checkAdapters', () => {
  const repoRoot = '/repo';
  const prefix = 'oak-';
  const sampleCanonical: ParsedCanonical = {
    id: 'sample',
    relativeDir: 'sample',
    frontmatter: { name: 'sample', description: 'A sample canonical skill.' },
    canonicalPath: '/repo/.agent/skills/sample/SKILL-CANONICAL.md',
    canonicalFilename: 'SKILL-CANONICAL.md',
    body: '\nbody\n',
  };

  const sampleCanonicalText =
    '---\nname: sample\ndescription: A sample canonical skill.\n---\n\nbody\n';

  function expectedAdapter(surface: AdapterSurface): { path: string; content: string } {
    return {
      path: adapterTargetPath(repoRoot, prefix, sampleCanonical.id, surface),
      content: renderAdapter(sampleCanonical, prefix, surface),
    };
  }

  it('reports no drift when adapters match what the generator would emit', async () => {
    const claude = expectedAdapter('claude');
    const agents = expectedAdapter('agents');
    const fs = makeFs(
      new Map([
        [
          sampleCanonical.canonicalPath,
          '---\nname: sample\ndescription: A sample canonical skill.\n---\n\nbody\n',
        ],
        [claude.path, claude.content],
        [agents.path, agents.content],
      ]),
    );

    const result = await checkAdapters({ repoRoot, prefix }, fs);

    expect(result.drifted).toEqual([]);
    expect(result.missing).toEqual([]);
  });

  it('reports the discovered canonical count so an empty corpus can refuse loudly', async () => {
    const directories = new Map<string, readonly string[]>([['/repo/.agent/skills', []]]);
    const files = new Map<string, string>();

    const result = await checkAdapters(
      { repoRoot: '/repo', prefix: 'oak-' },
      makeTreeFs(directories, files),
    );

    expect(result.canonicalCount).toBe(0);
  });

  it('surfaces skipped directories — content no harness can summon must fail the check', async () => {
    const directories = new Map([['/repo/.agent/skills', ['ghost']]]);
    const files = new Map<string, string>();

    const result = await checkAdapters(
      { repoRoot: '/repo', prefix: 'oak-' },
      makeTreeFs(directories, files),
    );

    expect(result.skipped).toHaveLength(1);
    expect(result.skipped[0]?.relativeDir).toBe('ghost');
    expect(result.skipped[0]?.reason).toContain('no readable SKILL-CANONICAL.md');
  });

  it('detects drift in a modified adapter that is still recognisably ours', async () => {
    const claude = expectedAdapter('claude');
    const agents = expectedAdapter('agents');
    const fs = makeFs(
      new Map([
        [
          sampleCanonical.canonicalPath,
          '---\nname: sample\ndescription: A sample canonical skill.\n---\n\nbody\n',
        ],
        // A frontmatter edit drifts the bytes but keeps the structural
        // stub shape, so the entry is still ours to adjudicate.
        [claude.path, claude.content.replace('A sample canonical skill.', 'Edited by hand.')],
        [agents.path, agents.content],
      ]),
    );

    const result = await checkAdapters({ repoRoot, prefix }, fs);

    expect(result.drifted).toEqual([claude.path]);
    expect(result.missing).toEqual([]);
  });

  it('reports content appended to an adapter as drift on either surface: the marker still proves it ours, and a run replaces it', async () => {
    const claude = expectedAdapter('claude');
    const agents = expectedAdapter('agents');
    const fs = makeFs(
      new Map([
        [sampleCanonical.canonicalPath, sampleCanonicalText],
        [claude.path, `${claude.content}\n<!-- drift -->\n`],
        [agents.path, `${agents.content}\nA line added by hand.\n`],
      ]),
    );

    const result = await checkAdapters({ repoRoot, prefix }, fs);

    expect(result.drifted).toEqual([claude.path, agents.path]);
    expect(result.refused).toEqual([]);
  });

  it('refuses an earlier stub mangled beyond recognition: an unprovable occupant is never adjudicated as drift', async () => {
    const claude = expectedAdapter('claude');
    const agents = expectedAdapter('agents');
    const fs = makeFs(
      new Map([
        [sampleCanonical.canonicalPath, sampleCanonicalText],
        [claude.path, claude.content],
        // Content appended to a two-line stub breaks its structural shape
        // and no marker line stands above it — the entry can no longer be
        // proven ours; the checker refuses instead of inviting a
        // regeneration over unproven territory.
        [agents.path, `${earlierStub('Cross-tool')}\n<!-- drift -->\n`],
      ]),
    );

    const result = await checkAdapters({ repoRoot, prefix }, fs);

    expect(result.drifted).toEqual([]);
    expect(result.refused.some((message) => /not recognisably ours/.test(message))).toBe(true);
  });

  it('reports an edited canonical body as drift on both surfaces', async () => {
    const claude = expectedAdapter('claude');
    const agents = expectedAdapter('agents');
    const fs = makeFs(
      new Map([
        [sampleCanonical.canonicalPath, sampleCanonicalText.replace('body', 'an edited body')],
        [claude.path, claude.content],
        [agents.path, agents.content],
      ]),
    );

    const result = await checkAdapters({ repoRoot, prefix }, fs);

    expect(result.drifted).toEqual([claude.path, agents.path]);
    expect(result.missing).toEqual([]);
    expect(result.refused).toEqual([]);
  });

  it('reports the two-line stub an earlier run wrote as drift on either surface, never as a foreign occupant', async () => {
    const claudePath = expectedAdapter('claude').path;
    const agentsPath = expectedAdapter('agents').path;
    const fs = makeFs(
      new Map([
        [sampleCanonical.canonicalPath, sampleCanonicalText],
        [claudePath, earlierStub('Claude Code')],
        [agentsPath, earlierStub('Cross-tool')],
      ]),
    );

    const result = await checkAdapters({ repoRoot, prefix }, fs);

    expect(result.drifted).toEqual([claudePath, agentsPath]);
    expect(result.refused).toEqual([]);
  });

  it('detects missing adapters', async () => {
    const claude = expectedAdapter('claude');
    const agents = expectedAdapter('agents');
    const fs = makeFs(
      new Map([
        [
          sampleCanonical.canonicalPath,
          '---\nname: sample\ndescription: A sample canonical skill.\n---\n\nbody\n',
        ],
        [claude.path, claude.content],
      ]),
    );

    const result = await checkAdapters({ repoRoot, prefix }, fs);

    expect(result.missing).toEqual([agents.path]);
    expect(result.drifted).toEqual([]);
  });
});

describe('checkAdapters carriage', () => {
  const repoRoot = '/repo';
  const prefix = 'oak-';
  const canonicalDir = '/repo/.agent/skills/cognition/structured-inquiry';
  const parsedParallax: ParsedCanonical = {
    id: 'structured-inquiry',
    relativeDir: 'cognition/structured-inquiry',
    frontmatter: { name: 'x', description: 'A canonical skill.' },
    canonicalPath: `${canonicalDir}/SKILL-CANONICAL.md`,
    canonicalFilename: 'SKILL-CANONICAL.md',
    body: '\nbody\n',
  };

  function adapterFixture(): ReadonlyMap<string, string> {
    const entries = new Map<string, string>([[parsedParallax.canonicalPath, canonicalBody]]);
    for (const surface of ['claude', 'agents'] as const) {
      entries.set(
        adapterTargetPath(repoRoot, prefix, parsedParallax.id, surface),
        renderAdapter(parsedParallax, prefix, surface),
      );
    }
    return entries;
  }

  function withCarried(extra: ReadonlyMap<string, string>): CheckerFs {
    return makeTreeFs(new Map(), new Map([...adapterFixture(), ...extra]));
  }

  const claudeDir = '/repo/.claude/skills/oak-structured-inquiry';
  const agentsDir = '/repo/.agents/skills/oak-structured-inquiry';

  it('is green when every carried file is byte-identical on both surfaces, counting the canonical carried set', async () => {
    const fs = withCarried(
      new Map([
        [`${canonicalDir}/references/a.md`, 'alpha'],
        [`${claudeDir}/references/a.md`, 'alpha'],
        [`${agentsDir}/references/a.md`, 'alpha'],
      ]),
    );

    const result = await checkAdapters({ repoRoot, prefix }, fs);

    expect(result.drifted).toEqual([]);
    expect(result.missing).toEqual([]);
    expect(result.orphaned).toEqual([]);
    expect(result.carriedFileCount).toBe(1);
  });

  it('reports drift on a mutated carried file on one surface only', async () => {
    const fs = withCarried(
      new Map([
        [`${canonicalDir}/references/a.md`, 'alpha'],
        [`${claudeDir}/references/a.md`, 'alpha — mutated'],
        [`${agentsDir}/references/a.md`, 'alpha'],
      ]),
    );

    const result = await checkAdapters({ repoRoot, prefix }, fs);

    // Product reports host-joined paths; compare in POSIX form (same seam as
    // the fixture lookups above).
    expect(result.drifted.map(posixPath)).toEqual([`${claudeDir}/references/a.md`]);
  });

  it('reports a carried file missing from a surface', async () => {
    const fs = withCarried(
      new Map([
        [`${canonicalDir}/scripts/tool.py`, 'code'],
        [`${claudeDir}/scripts/tool.py`, 'code'],
      ]),
    );

    const result = await checkAdapters({ repoRoot, prefix }, fs);

    expect(result.missing.map(posixPath)).toEqual([`${agentsDir}/scripts/tool.py`]);
  });

  it('reports orphans: projection files whose canonical source is gone', async () => {
    const fs = withCarried(new Map([[`${claudeDir}/references/deleted-upstream.md`, 'stale']]));

    const result = await checkAdapters({ repoRoot, prefix }, fs);

    expect(result.orphaned.map(posixPath)).toEqual([`${claudeDir}/references/deleted-upstream.md`]);
  });
});

describe('generateExitCode', () => {
  it('returns success when nothing was skipped and no leaf ids collide', () => {
    expect(
      generateExitCode({
        written: ['a', 'b'],
        skipped: [],
        duplicates: [],
        pruned: [],
        refused: [],
        sweptStale: [],
        cleared: [],
      }),
    ).toBe(0);
  });

  it('fails hard when any directory was skipped', () => {
    expect(
      generateExitCode({
        written: ['a'],
        skipped: [{ relativeDir: 'uncategorised', reason: 'no readable SKILL-CANONICAL.md' }],
        duplicates: [],
        pruned: [],
        refused: [],
        sweptStale: [],
        cleared: [],
      }),
    ).toBe(1);
  });

  it('fails hard when any emission was refused', () => {
    expect(
      generateExitCode({
        written: ['a'],
        skipped: [],
        duplicates: [],
        pruned: [],
        refused: ['canonical carried tree contains a symlink'],
        sweptStale: [],
        cleared: [],
      }),
    ).toBe(1);
  });

  it('fails hard when leaf ids collide in the flat adapter namespace', () => {
    expect(
      generateExitCode({
        written: [],
        skipped: [],
        duplicates: ['member-a'],
        pruned: [],
        refused: [],
        sweptStale: [],
        cleared: [],
      }),
    ).toBe(1);
  });

  it('treats pruned orphans as a successful cure, not a failure', () => {
    expect(
      generateExitCode({
        written: ['a'],
        skipped: [],
        duplicates: [],
        pruned: ['b'],
        refused: [],
        sweptStale: [],
        cleared: [],
      }),
    ).toBe(0);
  });
});
