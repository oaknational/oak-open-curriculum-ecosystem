/**
 * Unit tests for the size standards of a canonical skill file: its text goes
 * in, its measured size and the findings on it come out.
 *
 * @remarks
 * The two limits are written here as the numbers in the estate's own
 * standard (`.agent/skills/skill-canonical-template.md`: "fewer than 500
 * lines, frontmatter included" and a body of "at most 14,000 characters"), so
 * these tests hold the product to that source and never to its own constants.
 */

import { describe, expect, it } from 'vitest';

import { findSizeFindings, measureCanonicalSize } from './validate-skill-form-size.js';

const FILE = '.agent/skills/a-concern/a-skill/SKILL-CANONICAL.md';

/** A frontmatter block of four lines. */
const FRONTMATTER = '---\nname: a-skill\ndescription: Does one thing.\n---\n';

/** The standards the findings on one measured size name, in the order reported. */
function standardsOf(lineCount: number, bodyCharacterCount: number): string[] {
  return findSizeFindings(FILE, { lineCount, bodyCharacterCount }).map(
    (finding) => finding.standard,
  );
}

describe('measureCanonicalSize', () => {
  it('counts every line of the file, the frontmatter included', () => {
    expect(measureCanonicalSize(`${FRONTMATTER}\n# A skill\n`).lineCount).toBe(6);
  });

  it('counts a last line that has no line ending', () => {
    expect(measureCanonicalSize(`${FRONTMATTER}\n# A skill`).lineCount).toBe(6);
  });

  it('counts no line in an empty file', () => {
    expect(measureCanonicalSize('').lineCount).toBe(0);
  });

  it('counts the characters below the frontmatter, and none of the frontmatter', () => {
    expect(measureCanonicalSize(`${FRONTMATTER}\n# A skill\n`).bodyCharacterCount).toBe(9);
  });

  it('does not count the blank space before and after the body', () => {
    expect(measureCanonicalSize(`${FRONTMATTER}\n\n  body text  \n\n\n`).bodyCharacterCount).toBe(
      9,
    );
  });

  it('counts a line ending inside the body as one character', () => {
    expect(measureCanonicalSize(`${FRONTMATTER}one\ntwo\n`).bodyCharacterCount).toBe(7);
  });

  it('counts a character outside the basic plane once, not as its two code units', () => {
    expect(measureCanonicalSize(`${FRONTMATTER}a🙂b\n`).bodyCharacterCount).toBe(3);
  });

  it('counts the whole text as the body where the file opens with no frontmatter', () => {
    expect(measureCanonicalSize('# A skill\n').bodyCharacterCount).toBe(9);
  });
});

describe('findSizeFindings', () => {
  it('accepts a file of 499 lines with a body of 14,000 characters', () => {
    expect(standardsOf(499, 14_000)).toEqual([]);
  });

  it('reports a file of 500 lines, at the canonical file, with the count and the limit', () => {
    const findings = findSizeFindings(FILE, { lineCount: 500, bodyCharacterCount: 1 });

    expect(findings).toHaveLength(1);
    expect(findings[0]).toMatchObject({
      file: FILE,
      standard: 'canonical-line-count',
      measured: '500 lines',
    });
    expect(findings[0]?.limit).toContain('500');
  });

  it('reports a body of 14,001 characters, at the canonical file, with the count and the limit', () => {
    const findings = findSizeFindings(FILE, { lineCount: 1, bodyCharacterCount: 14_001 });

    expect(findings).toHaveLength(1);
    expect(findings[0]).toMatchObject({
      file: FILE,
      standard: 'body-character-count',
      measured: '14001 characters',
    });
    expect(findings[0]?.limit).toContain('14000');
  });

  it('reports both limits when both are passed, the lines first', () => {
    expect(standardsOf(500, 14_001)).toEqual(['canonical-line-count', 'body-character-count']);
  });
});
