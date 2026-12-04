import { describe, expect, it } from 'vitest';

import {
  carriedBodyMarkerLine,
  isRoundTrippableCanonicalRef,
  parseAdapterStubPointer,
} from '../../src/skills-adapter-generate/adapter-stub';

import { earlierStubPointerLine } from './test-helpers/earlier-stub';

const FRONTMATTER = '---\nname: oak-structured-inquiry\ndescription: A skill.\n---\n\n';
const TITLE = '# Parallax (Claude Code)\n\n';

/** The one literal pin of the earlier stub's pointer line, as it sits on
 * disk wherever a run has not yet replaced it: the parser must keep reading
 * exactly this, and the test helper every other fixture uses must keep
 * writing exactly this. */
const LITERAL_MARKER =
  'Read and follow `.agent/skills/cognition/structured-inquiry/SKILL-CANONICAL.md`.';

describe('the earlier two-line stub ↔ parseAdapterStubPointer', () => {
  it('pins the literal pointer line and reads it back from a whole stub', () => {
    const canonicalRef = 'cognition/structured-inquiry/SKILL-CANONICAL.md';

    expect(earlierStubPointerLine(canonicalRef)).toBe(LITERAL_MARKER);
    expect(parseAdapterStubPointer(`${FRONTMATTER}${TITLE}${LITERAL_MARKER}\n`)).toBe(canonicalRef);
  });

  it('cannot round-trip a canonicalRef containing a backtick — the recorded bound: such a stub falls out of jurisdiction', () => {
    const hostile = 'cognition/back`tick/SKILL-CANONICAL.md';

    const content = `${FRONTMATTER}${TITLE}${earlierStubPointerLine(hostile)}\n`;

    expect(parseAdapterStubPointer(content)).toBeUndefined();
  });

  it.each([
    {
      ref: 'cognition/structured-inquiry/SKILL-CANONICAL.md',
      ok: true,
      why: 'a clean multi-segment ref',
    },
    { ref: 'commit/SKILL-CANONICAL.md', ok: true, why: 'a clean two-segment ref' },
    {
      ref: 'cognition/back`tick/SKILL-CANONICAL.md',
      ok: false,
      why: 'a backtick breaks the marker',
    },
    {
      ref: 'cognition/new\nline/SKILL-CANONICAL.md',
      ok: false,
      why: 'a newline breaks the marker',
    },
    { ref: 'SKILL-CANONICAL.md', ok: false, why: 'a single segment is not a projection ref' },
    {
      ref: 'cognition/../escape/SKILL-CANONICAL.md',
      ok: false,
      why: 'a dot-dot segment is unclean',
    },
    {
      ref: String.raw`cognition/back\slash/SKILL-CANONICAL.md`,
      ok: false,
      why: 'a backslash segment is unclean',
    },
    {
      ref: 'vendor/README.md',
      ok: false,
      why: 'a clean ref that does not target the generated canonical filename is not one we emit',
    },
  ])('isRoundTrippableCanonicalRef: $why ($ok)', ({ ref, ok }) => {
    expect(isRoundTrippableCanonicalRef(ref)).toBe(ok);
  });
});

describe('parseAdapterStubPointer — structural recognition', () => {
  const pointer = earlierStubPointerLine('cognition/structured-inquiry/SKILL-CANONICAL.md');

  it.each([
    {
      why: 'a marker quoted inside a fenced example is NOT membership',
      content: `${FRONTMATTER}# Vendor Skill\n\nHow Oak stubs look:\n\n\`\`\`md\n${pointer}\n\`\`\`\n`,
    },
    {
      why: 'a marker mentioned mid-prose is NOT membership',
      content: `${FRONTMATTER}${TITLE}This doc explains that ${pointer} is the convention.\n`,
    },
    {
      why: 'extra body content beyond title + pointer is NOT membership',
      content: `${FRONTMATTER}${TITLE}${pointer}\n\nAnd further vendor instructions here.\n`,
    },
    {
      why: 'missing frontmatter is NOT membership',
      content: `${TITLE}${pointer}\n`,
    },
    {
      why: 'a traversal pointer is rejected',
      content: `${FRONTMATTER}${TITLE}Read and follow \`.agent/skills/../../etc/passwd\`.\n`,
    },
    {
      why: 'an absolute-ish single-segment pointer is rejected',
      content: `${FRONTMATTER}${TITLE}Read and follow \`.agent/skills/passwd\`.\n`,
    },
    {
      why: 'plain foreign content is NOT membership',
      content: '# Clerk\n\nVendor skill body.\n',
    },
    {
      why: 'a well-formed stub pointing at a non-SKILL-CANONICAL.md target is NOT ours — a foreign two-line stub must stay out of --clear jurisdiction',
      content: `${FRONTMATTER}${TITLE}${earlierStubPointerLine('vendor/README.md')}\n`,
    },
  ])('$why', ({ content }) => {
    expect(parseAdapterStubPointer(content)).toBeUndefined();
  });

  it('recognises the cross-tool stub earlier runs wrote', () => {
    const crossTool = `${FRONTMATTER}# Parallax (Cross-tool)\n\n${pointer}\n`;

    expect(parseAdapterStubPointer(crossTool)).toBe(
      'cognition/structured-inquiry/SKILL-CANONICAL.md',
    );
  });

  it('still recognises the two-line Claude stub earlier runs wrote, so a run can replace it', () => {
    expect(parseAdapterStubPointer(`${FRONTMATTER}${TITLE}${pointer}\n`)).toBe(
      'cognition/structured-inquiry/SKILL-CANONICAL.md',
    );
  });
});

/** The one literal pin of the body-carrying marker's on-disk form. */
const LITERAL_CARRIED_MARKER =
  '<!-- Generated from `.agent/skills/cognition/structured-inquiry/SKILL-CANONICAL.md`; edit that file, then run pnpm skills:generate -->';

describe('carriedBodyMarkerLine ↔ parseAdapterStubPointer', () => {
  const canonicalRef = 'cognition/structured-inquiry/SKILL-CANONICAL.md';
  const marker = carriedBodyMarkerLine(canonicalRef);

  it('pins the literal marker form and round-trips it through an adapter that carries a body', () => {
    expect(marker).toBe(LITERAL_CARRIED_MARKER);
    expect(
      parseAdapterStubPointer(
        `${FRONTMATTER}${LITERAL_CARRIED_MARKER}\n\n# Parallax\n\nAny body at all.\n`,
      ),
    ).toBe(canonicalRef);
  });

  it('recognises the marker whatever follows it, a hand edit and a quoted stub pointer included', () => {
    const pointer = earlierStubPointerLine('vendor/other/SKILL-CANONICAL.md');

    expect(
      parseAdapterStubPointer(`${FRONTMATTER}${marker}\n\n# Title\n\n${pointer}\n\nEdited.\n`),
    ).toBe(canonicalRef);
  });

  it('recognises the marker when nothing follows it', () => {
    expect(parseAdapterStubPointer(`${FRONTMATTER}${marker}\n`)).toBe(canonicalRef);
  });

  it.each([
    {
      why: 'a marker that is not the first body line is NOT membership',
      content: `${FRONTMATTER}# Vendor Skill\n\n${marker}\n`,
    },
    {
      why: 'a marker quoted inside a fence is NOT membership',
      content: `${FRONTMATTER}\`\`\`md\n${marker}\n\`\`\`\n`,
    },
    {
      why: 'a marker with text after it on the line is NOT membership',
      content: `${FRONTMATTER}${marker} and more\n\nBody.\n`,
    },
    {
      why: 'an indented marker is NOT membership',
      content: `${FRONTMATTER}  ${marker}\n\nBody.\n`,
    },
    {
      why: 'a marker without frontmatter above it is NOT membership',
      content: `${marker}\n\nBody.\n`,
    },
    {
      why: 'a marker naming a file other than the generated canonical is NOT ours',
      content: `${FRONTMATTER}${carriedBodyMarkerLine('vendor/README.md')}\n\nBody.\n`,
    },
    {
      why: 'a traversal marker is rejected',
      content: `${FRONTMATTER}${carriedBodyMarkerLine('../../etc/SKILL-CANONICAL.md')}\n\nBody.\n`,
    },
    {
      why: 'a single-segment marker is rejected',
      content: `${FRONTMATTER}${carriedBodyMarkerLine('SKILL-CANONICAL.md')}\n\nBody.\n`,
    },
    {
      why: 'a ref carrying a backtick cannot round-trip',
      content: `${FRONTMATTER}${carriedBodyMarkerLine('cognition/back`tick/SKILL-CANONICAL.md')}\n`,
    },
  ])('$why', ({ content }) => {
    expect(parseAdapterStubPointer(content)).toBeUndefined();
  });
});
