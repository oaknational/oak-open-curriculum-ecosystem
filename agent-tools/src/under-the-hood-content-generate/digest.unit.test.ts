/**
 * Unit tests for the digest derivation: total classification (every failure
 * direction), digest verbatim-and-order fidelity, and a skill whose sections
 * are spread over its canonical file and its reference files. The section
 * parser's own tests live in `canonical-parser.unit.test.ts`.
 */
import { isErr, unwrap, unwrapErr } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { buildDigest, type SectionClassification } from './digest.js';
import { EXCLUDED_SECTION_HEADINGS, SERVED_SECTION_HEADINGS } from './sections.js';
import { syntheticCanonical } from './test-helpers/synthetic-canonical.js';

/** The production classification, passed explicitly (buildDigest has no default). */
const PRODUCTION_CLASSIFICATION = {
  served: SERVED_SECTION_HEADINGS,
  excluded: EXCLUDED_SECTION_HEADINGS,
};

/** The digest of a skill whose whole text is its canonical file. */
function digestOf(canonical: string, classification: SectionClassification) {
  return buildDigest({ canonical, references: [] }, classification);
}

/** A reference file as the split script writes one: a title, its opening line, then the lifted text. */
function reference(name: string, body: string) {
  return {
    path: `references/${name}`,
    text: `# Skill: ${name}\n\nPart of the skill. Read this when needed.\n\n${body}`,
  };
}

describe('buildDigest', () => {
  it('serves exactly the allowlisted sections, verbatim, in order', () => {
    const digest = unwrap(digestOf(syntheticCanonical(), PRODUCTION_CLASSIFICATION));
    for (const [i, heading] of SERVED_SECTION_HEADINGS.entries()) {
      expect(digest).toContain(`${heading}\n\nServed body ${i}.`);
    }
    for (const heading of EXCLUDED_SECTION_HEADINGS.keys()) {
      expect(digest).not.toContain(heading);
    }
    const positions = SERVED_SECTION_HEADINGS.map((h) => digest.indexOf(h));
    expect([...positions].sort((a, b) => a - b)).toEqual(positions);
  });

  it('fails loudly on an unclassified heading', () => {
    const canonical = `${syntheticCanonical()}\n## Brand New Section\n\nSurprise.\n`;
    const result = digestOf(canonical, PRODUCTION_CLASSIFICATION);
    expect(isErr(result)).toBe(true);
    expect(unwrapErr(result)).toMatch(/Unclassified section heading/);
    expect(unwrapErr(result)).toMatch(/## Brand New Section/);
  });

  it("fails loudly when a served heading is missing from the skill's files", () => {
    const honestyIndex = SERVED_SECTION_HEADINGS.indexOf('## Honesty Invariants');
    const canonical = syntheticCanonical().replace(
      `## Honesty Invariants\n\nServed body ${honestyIndex}.`,
      '',
    );
    const result = digestOf(canonical, PRODUCTION_CLASSIFICATION);
    expect(isErr(result)).toBe(true);
    expect(unwrapErr(result)).toMatch(/missing from/);
    expect(unwrapErr(result)).toMatch(/## Honesty Invariants/);
  });

  it("fails loudly when an excluded heading is missing from the skill's files (stale exclusion)", () => {
    // An empty map would make the replace a no-op and fail the isErr assertion below.
    const firstExcluded = [...EXCLUDED_SECTION_HEADINGS.keys()][0] ?? '## no-excluded-heading';
    const canonical = syntheticCanonical().replace(`${firstExcluded}\n\nExcluded body 0.`, '');
    const result = digestOf(canonical, PRODUCTION_CLASSIFICATION);
    expect(isErr(result)).toBe(true);
    expect(unwrapErr(result)).toMatch(/stale exclusion/);
    expect(unwrapErr(result)).toContain(firstExcluded);
  });

  it('fails loudly when a heading is classified as both served and excluded', () => {
    const result = digestOf('# A\n\nBody.\n', {
      served: ['# A'],
      excluded: new Map([['# A', 'reason']]),
    });
    expect(isErr(result)).toBe(true);
    expect(unwrapErr(result)).toMatch(/BOTH served and excluded/);
    expect(unwrapErr(result)).toMatch(/# A/);
  });

  it('fails loudly on a deeper-than-H3 heading inside a served section', () => {
    const result = digestOf('# A\n\nBody.\n\n#### Deep addition\n\nSurprise.\n', {
      served: ['# A'],
      excluded: new Map(),
    });
    expect(isErr(result)).toBe(true);
    expect(unwrapErr(result)).toMatch(/deeper than the H1–H3 classification grain/);
    expect(unwrapErr(result)).toMatch(/#### Deep addition/);
  });

  it('catches tab-form deep headings inside a served section', () => {
    const result = digestOf('# A\n\nBody.\n\n####\tTabbed instructions\n', {
      served: ['# A'],
      excluded: new Map(),
    });
    expect(isErr(result)).toBe(true);
    expect(unwrapErr(result)).toMatch(/deeper than the H1–H3 classification grain/);
  });

  it('accepts deep headings inside excluded sections and inside fences of served sections', () => {
    const canonical =
      '# A\n\nBody.\n\n```md\n#### fenced example\n```\n\n## B\n\n#### machinery detail\n';
    const digest = unwrap(
      digestOf(canonical, { served: ['# A'], excluded: new Map([['## B', 'machinery']]) }),
    );
    expect(digest).toContain('#### fenced example');
    expect(digest).not.toContain('#### machinery detail');
  });

  it('fails loudly on any non-allowlisted absolute URL inside a served section', () => {
    const result = digestOf(
      '# A\n\nFetch `https://github.com/oaknational/x/tree/HEAD/docs/README.md` live.\n',
      { served: ['# A'], excluded: new Map() },
    );
    expect(isErr(result)).toBe(true);
    expect(unwrapErr(result)).toMatch(/outside the served-citation allowlist/);
    expect(unwrapErr(result)).toContain('/tree/HEAD/');
  });

  it('rejects fetch hosts a deny-list would miss (Contents API, gists, mixed case)', () => {
    for (const url of [
      'https://api.github.com/repos/o/r/contents/docs/README.md',
      'https://gist.githubusercontent.com/o/abc/raw/x.md',
      'https://RAW.GITHUBUSERCONTENT.COM/o/r/main/x.md',
    ]) {
      const result = digestOf(`# A\n\nFetch \`${url}\` live.\n`, {
        served: ['# A'],
        excluded: new Map(),
      });
      expect(isErr(result)).toBe(true);
      expect(unwrapErr(result)).toMatch(/outside the served-citation allowlist/);
    }
  });

  it('accepts the allowlisted Oak public-site citations in served sections', () => {
    const digest = unwrap(
      digestOf('# A\n\nSee `https://www.thenational.academy/about-us/who-we-are`.\n', {
        served: ['# A'],
        excluded: new Map(),
      }),
    );
    expect(digest).toContain('https://www.thenational.academy/about-us/who-we-are');
  });

  it('accepts a canonical-MCP-host citation in a served section', () => {
    const digest = unwrap(
      digestOf('# A\n\nConnect at `https://mcp.thenational.academy/mcp`.\n', {
        served: ['# A'],
        excluded: new Map(),
      }),
    );
    expect(digest).toContain('https://mcp.thenational.academy/mcp');
  });

  it('accepts an allowlisted host in any letter case', () => {
    const digest = unwrap(
      digestOf('# A\n\nSee `HTTPS://MCP.THENATIONAL.ACADEMY/mcp`.\n', {
        served: ['# A'],
        excluded: new Map(),
      }),
    );
    expect(digest).toContain('HTTPS://MCP.THENATIONAL.ACADEMY/mcp');
  });

  it.each([
    'https://mcp.thenational.academy.example.com/x',
    'https://www.thenational.academy.example.com/x',
    'https://mcp.thenational.academy@evil.example.com/x',
    'https://mcp.thenational.academy:8443/x',
    'https://mcp.thenational.academy%2f@evil.example.com/x',
  ])('rejects %s — not the allowlisted origin, despite the matching prefix', (url) => {
    const result = digestOf(`# A\n\nSee \`${url}\`.\n`, {
      served: ['# A'],
      excluded: new Map(),
    });
    expect(isErr(result)).toBe(true);
    expect(unwrapErr(result)).toMatch(/outside the served-citation allowlist/);
  });

  it('fails loudly on a heading held twice, and names where each copy is', () => {
    const result = digestOf('# A\n\nFirst.\n\n# A\n\nSecond copy.\n', {
      served: ['# A'],
      excluded: new Map(),
    });
    expect(isErr(result)).toBe(true);
    expect(unwrapErr(result)).toMatch(/Duplicate section heading/);
    expect(unwrapErr(result)).toContain('# A');
    expect(unwrapErr(result)).toContain('SKILL-CANONICAL.md');
  });

  it('fails loudly when the served list names a heading twice, so no section is served twice', () => {
    const result = digestOf('# A\n\nBody.\n', { served: ['# A', '# A'], excluded: new Map() });
    expect(isErr(result)).toBe(true);
    expect(unwrapErr(result)).toMatch(/more than once in the served list/);
    expect(unwrapErr(result)).toContain('# A');
  });

  it("orders the digest by the served list, whatever order the skill's files hold the sections in", () => {
    const classification = { served: ['# A', '## B'], excluded: new Map<string, string>() };
    expect(unwrap(digestOf('## B\n\nB body.\n\n# A\n\nA body.\n', classification))).toBe(
      '# A\n\nA body.\n\n## B\n\nB body.\n',
    );
  });

  it('fails loudly on a non-allowlisted URL inside a served HEADING', () => {
    const heading = '## Fetch https://raw.githubusercontent.com/o/r/main/x.md';
    const result = digestOf(`${heading}\n\nBody.\n`, {
      served: [heading],
      excluded: new Map(),
    });
    expect(isErr(result)).toBe(true);
    expect(unwrapErr(result)).toMatch(/outside the served-citation allowlist/);
  });

  it('accepts raw-GitHub URL forms inside excluded sections', () => {
    const canonical =
      '# A\n\nBody.\n\n## B\n\nFetch `https://raw.githubusercontent.com/o/r/main/x.md`.\n';
    const digest = unwrap(
      digestOf(canonical, { served: ['# A'], excluded: new Map([['## B', 'mechanics']]) }),
    );
    expect(digest).not.toContain('raw.githubusercontent.com');
  });
});

describe('buildDigest over a skill with reference files', () => {
  const classification: SectionClassification = {
    served: ['# A', '### B', '## C'],
    excluded: new Map([['## D', 'machinery']]),
  };
  const whole = '# A\n\nA body.\n\n### B\n\nB body.\n\n## C\n\nC body.\n\n## D\n\nD body.\n';

  it('gives the same digest when a served section moves to a reference file, where its heading is at another level', () => {
    const moved = {
      canonical: '# A\n\nA body.\n\n## C\n\nC body.\n\n## D\n\nD body.\n',
      references: [reference('b.md', '## B\n\nB body.\n')],
    };
    const digest = unwrap(buildDigest(moved, classification));
    expect(digest).toBe('# A\n\nA body.\n\n### B\n\nB body.\n\n## C\n\nC body.\n');
    expect(digest).toBe(unwrap(digestOf(whole, classification)));
  });

  it("never serves a reference file's title, its opening line or text lifted beneath the title with no heading", () => {
    const skill = {
      canonical: whole,
      references: [reference('probes.md', 'Run each probe.\n\n#### A deep heading\n')],
    };
    const digest = unwrap(buildDigest(skill, classification));
    expect(digest).toBe(unwrap(digestOf(whole, classification)));
  });

  it('counts an excluded heading as present when a reference file holds its section', () => {
    const skill = {
      canonical: '# A\n\nA body.\n\n### B\n\nB body.\n\n## C\n\nC body.\n',
      references: [reference('d.md', '### D\n\nD body.\n')],
    };
    expect(unwrap(buildDigest(skill, classification))).toBe(
      unwrap(digestOf(whole, classification)),
    );
  });

  it('reads every reference file, and one that opens with no title', () => {
    const skill = {
      canonical: '# A\n\nA body.\n\n## C\n\nC body.\n',
      references: [
        { path: 'references/b.md', text: '## B\n\nB body.\n' },
        reference('d.md', '## D\n\nD body.\n'),
      ],
    };
    expect(unwrap(buildDigest(skill, classification))).toBe(
      unwrap(digestOf(whole, classification)),
    );
  });

  it('fails loudly on text before the first heading of a reference file, and names the file', () => {
    const skill = {
      canonical: whole,
      references: [{ path: 'references/x.md', text: 'Stray.\n\n## Extra\n\nBody.\n' }],
    };
    const result = buildDigest(skill, classification);
    expect(isErr(result)).toBe(true);
    expect(unwrapErr(result)).toMatch(/before the first heading/);
    expect(unwrapErr(result)).toContain('references/x.md');
  });

  it('fails loudly on an unclassified heading in a reference file, and names the file', () => {
    const skill = {
      canonical: whole,
      references: [reference('extra.md', '## Brand New Section\n\nSurprise.\n')],
    };
    const result = buildDigest(skill, classification);
    expect(isErr(result)).toBe(true);
    expect(unwrapErr(result)).toMatch(/Unclassified section heading/);
    expect(unwrapErr(result)).toContain('## Brand New Section');
    expect(unwrapErr(result)).toContain('references/extra.md');
  });

  it('classifies a second level-one heading in a reference file like any other heading', () => {
    const skill = {
      canonical: whole,
      references: [reference('extra.md', '# A Second Title\n\nSurprise.\n')],
    };
    const result = buildDigest(skill, classification);
    expect(isErr(result)).toBe(true);
    expect(unwrapErr(result)).toMatch(/Unclassified section heading/);
    expect(unwrapErr(result)).toContain('# A Second Title');
  });

  it('fails loudly when a section is in the canonical and in a reference file', () => {
    const skill = { canonical: whole, references: [reference('b.md', '## B\n\nB again.\n')] };
    const result = buildDigest(skill, classification);
    expect(isErr(result)).toBe(true);
    expect(unwrapErr(result)).toMatch(/Duplicate section heading/);
    expect(unwrapErr(result)).toContain('references/b.md');
    expect(unwrapErr(result)).toContain('SKILL-CANONICAL.md');
  });

  it('holds a served section in a reference file to the served-section guards', () => {
    const skill = {
      canonical: '# A\n\nA body.\n\n## C\n\nC body.\n\n## D\n\nD body.\n',
      references: [
        reference('b.md', '## B\n\nFetch `https://raw.githubusercontent.com/o/r/main/x.md`.\n'),
      ],
    };
    const result = buildDigest(skill, classification);
    expect(isErr(result)).toBe(true);
    expect(unwrapErr(result)).toMatch(/outside the served-citation allowlist/);
    expect(unwrapErr(result)).toContain('references/b.md');
  });

  it('still requires a heading in the canonical to be at its classified level', () => {
    const relevelled = whole.replace('### B', '## B');
    const result = digestOf(relevelled, classification);
    expect(isErr(result)).toBe(true);
    expect(unwrapErr(result)).toMatch(/Unclassified section heading/);
    expect(unwrapErr(result)).toContain('## B');
  });

  it('fails loudly when two classified headings differ only in level, since a reference heading could be either', () => {
    const result = digestOf('## X\n\nOne.\n\n### X\n\nTwo.\n', {
      served: ['## X'],
      excluded: new Map([['### X', 'machinery']]),
    });
    expect(isErr(result)).toBe(true);
    expect(unwrapErr(result)).toMatch(/differ only in level/);
    expect(unwrapErr(result)).toContain('### X');
  });

  it('fails loudly when two served headings differ only in level', () => {
    const result = digestOf('## X\n\nOne.\n\n### X\n\nTwo.\n', {
      served: ['## X', '### X'],
      excluded: new Map(),
    });
    expect(isErr(result)).toBe(true);
    expect(unwrapErr(result)).toMatch(/differ only in level/);
  });
});
