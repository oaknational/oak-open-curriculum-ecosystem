/**
 * A finding of the skill-form validator: what one carries, and how one prints.
 *
 * @remarks
 * A finding is written for the author who has to cure it, so it carries the
 * file to open, the standard broken, what was measured and the limit, and
 * nothing that needs a second lookup.
 *
 * @packageDocumentation
 */

/** A form standard a skill is held to, named as the state that meets it. */
type SkillFormStandard =
  | 'frontmatter-readable'
  | 'name-format'
  | 'name-length'
  | 'name-matches-directory'
  | 'description-not-empty'
  | 'description-length'
  | 'compatibility-length'
  | 'evals-json-present'
  | 'evals-json-parses';

/** What each standard is called in a finding's line. */
const STANDARD_TITLES: Readonly<Record<SkillFormStandard, string>> = {
  'frontmatter-readable': 'frontmatter the adapter generator reads',
  'name-format': 'name characters',
  'name-length': 'name length',
  'name-matches-directory': 'name equal to its directory name',
  'description-not-empty': 'description not empty',
  'description-length': 'description length',
  'compatibility-length': 'compatibility length',
  'evals-json-present': 'evals folder holding evals.json',
  'evals-json-parses': 'evals.json parsing as JSON',
};

/** One standard one skill breaks, with what an author needs to cure it. */
export interface SkillFormFinding {
  /** The file to edit or to create, relative to the repository root. */
  readonly file: string;
  /** The standard broken. */
  readonly standard: SkillFormStandard;
  /** What was measured. */
  readonly measured: string;
  /** The limit the measurement broke. */
  readonly limit: string;
}

/**
 * One finding as one line: the file, the standard, what was measured and the
 * limit.
 *
 * @remarks
 * A measurement that spans lines (a YAML reader's refusal carries a code
 * frame) is folded onto the one line, so every finding stays one line of the
 * gate's output.
 *
 * @param finding - The finding to print.
 * @returns The line, with no line break in it.
 */
export function formatFinding(finding: SkillFormFinding): string {
  const line =
    `${finding.file}: ${STANDARD_TITLES[finding.standard]}: ` +
    `measured ${finding.measured}; limit ${finding.limit}`;
  return line.replaceAll(/\s+/gu, ' ');
}
