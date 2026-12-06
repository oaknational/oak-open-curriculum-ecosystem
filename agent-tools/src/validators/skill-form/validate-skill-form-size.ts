/**
 * The size standards of the skill-form validator: a canonical file has fewer
 * than 500 lines, and its body is at most 14,000 characters.
 *
 * @remarks
 * The standards are the estate's own, written down once in
 * `.agent/skills/skill-canonical-template.md`, which gives the source of each
 * limit.
 *
 * The lines counted are every line of the file, the frontmatter included. The
 * body is the text below the frontmatter block, as the adapter generator
 * splits it (`canonicalBody`), without the blank space before and after it.
 * Characters are counted, never bytes or code units, so a count is the same
 * on every host and for every script.
 *
 * What is measured is the canonical file alone. The standard also counts a
 * reference that a skill tells every use to read in full; no check can tell
 * which references those are, so that part is held by review and is not
 * judged here.
 *
 * Nothing in this module reads a file.
 *
 * @packageDocumentation
 */

import { canonicalBody } from '../../skills-adapter-generate/canonical-document.js';

import type { SkillFormFinding } from './validate-skill-form-finding.js';

/** A canonical file has fewer lines than this. */
const LINE_COUNT_BOUND = 500;

/** A canonical file's body has at most this many characters. */
const BODY_CHARACTER_LIMIT = 14_000;

/** The measured size of one canonical file. */
export interface CanonicalSize {
  /** The lines of the file, the frontmatter included. */
  readonly lineCount: number;
  /** The characters of the body, without the blank space around it. */
  readonly bodyCharacterCount: number;
}

/** The lines of a text: a last line counts whether or not a line ending closes it. */
function countLines(text: string): number {
  if (text === '') {
    return 0;
  }
  const pieces = text.split('\n').length;
  return text.endsWith('\n') ? pieces - 1 : pieces;
}

/**
 * Measure a canonical file.
 *
 * @param text - The whole canonical file, frontmatter included.
 * @returns Its line count and the character count of its body.
 */
export function measureCanonicalSize(text: string): CanonicalSize {
  return {
    lineCount: countLines(text),
    bodyCharacterCount: Array.from(canonicalBody(text).trim()).length,
  };
}

/**
 * The findings on the size of one canonical file.
 *
 * @param file - The canonical file, relative to the repository root.
 * @param size - Its measured size.
 * @returns One finding for each limit passed, the lines first; empty when the
 * file is inside both.
 */
export function findSizeFindings(file: string, size: CanonicalSize): SkillFormFinding[] {
  const findings: SkillFormFinding[] = [];
  if (size.lineCount >= LINE_COUNT_BOUND) {
    findings.push({
      file,
      standard: 'canonical-line-count',
      measured: `${String(size.lineCount)} lines`,
      limit:
        `fewer than ${String(LINE_COUNT_BOUND)} lines, frontmatter included; move text into ` +
        "the skill's references folder, each file named in the core with when to read it",
    });
  }
  if (size.bodyCharacterCount > BODY_CHARACTER_LIMIT) {
    findings.push({
      file,
      standard: 'body-character-count',
      measured: `${String(size.bodyCharacterCount)} characters`,
      limit:
        `a body of at most ${String(BODY_CHARACTER_LIMIT)} characters below the frontmatter; ` +
        "move text into the skill's references folder, each file named in the core with when " +
        'to read it',
    });
  }
  return findings;
}
