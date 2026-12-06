/**
 * Unit tests for the canonical section parser: frontmatter stripping and
 * fence-aware heading detection.
 */
import { isErr, unwrap, unwrapErr } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { parseSkillSections } from './canonical-parser.js';

const FILE = 'skill/references/part.md';

describe('parseSkillSections', () => {
  it('strips frontmatter and does not read fenced # lines as headings', () => {
    const canonical =
      '---\nname: x\n---\n\n# Title\n\nBody.\n\n```yaml\n# fenced comment\n```\n\n## Next\n\nMore.\n';
    const sections = unwrap(parseSkillSections(canonical, FILE));
    expect(sections.map((s) => s.heading)).toEqual(['# Title', '## Next']);
    expect(sections[0]?.lines).toContain('# fenced comment');
  });

  it('reports unterminated frontmatter as an error', () => {
    const result = parseSkillSections('---\nname: x\n\n# Title\n', FILE);
    expect(isErr(result)).toBe(true);
    expect(unwrapErr(result)).toContain(FILE);
  });

  it('rejects non-blank content before the first heading (nothing ships silently)', () => {
    const result = parseSkillSections('---\nname: x\n---\n\nStray instruction.\n\n# Title\n', FILE);
    expect(isErr(result)).toBe(true);
    expect(unwrapErr(result)).toMatch(/before the first heading/);
    expect(unwrapErr(result)).toContain('Stray instruction.');
    expect(unwrapErr(result)).toContain(FILE);
  });

  it('recognises tab and end-of-line ATX heading forms', () => {
    const sections = unwrap(
      parseSkillSections('# A\n\n##\tTabbed\n\nBody.\n\n##\n\nBare.\n', FILE),
    );
    expect(sections.map((s) => s.heading)).toEqual(['# A', '##\tTabbed', '##']);
  });

  it('treats tilde fences as fences and deep-indented backticks as code, not fences', () => {
    const canonical =
      '# A\n\n~~~md\n# fenced by tildes\n~~~\n\n    ```\n## Real heading\n\nBody.\n';
    const sections = unwrap(parseSkillSections(canonical, FILE));
    expect(sections.map((s) => s.heading)).toEqual(['# A', '## Real heading']);
    expect(sections[0]?.lines).toContain('# fenced by tildes');
  });

  it('rejects a backtick opener whose info string contains a backtick (CommonMark)', () => {
    const canonical = '# A\n\n``` foo`bar\n### Not fenced after an invalid opener\n\nBody.\n';
    const sections = unwrap(parseSkillSections(canonical, FILE));
    expect(sections.map((s) => s.heading)).toEqual([
      '# A',
      '### Not fenced after an invalid opener',
    ]);
  });

  it('pairs fences by delimiter character and length (a shorter run inside stays content)', () => {
    const canonical =
      '# A\n\n````md\nA literal example:\n```\ninner\n```\n````\n\n## After the fence\n\nBody.\n';
    const sections = unwrap(parseSkillSections(canonical, FILE));
    expect(sections.map((s) => s.heading)).toEqual(['# A', '## After the fence']);
    expect(sections[0]?.lines).toContain('inner');
  });
});
