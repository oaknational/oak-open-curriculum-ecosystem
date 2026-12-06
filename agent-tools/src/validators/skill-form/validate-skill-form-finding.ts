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

/** A standard a skill, or the estate's count of skills, is held to, named as the state that meets it. */
type SkillFormStandard =
  | 'frontmatter-readable'
  | 'name-format'
  | 'adapter-name-length'
  | 'name-matches-directory'
  | 'description-not-empty'
  | 'description-length'
  | 'compatibility-not-empty'
  | 'compatibility-length'
  | 'modes-at-least-two'
  | 'modes-are-files'
  | 'canonical-line-count'
  | 'body-character-count'
  | 'evals-is-folder'
  | 'evals-json-present'
  | 'evals-json-loads'
  | 'trigger-validation-loads'
  | 'evals-result-retained'
  | 'skill-count';

/** What each standard is called in a finding's line. */
const STANDARD_TITLES: Readonly<Record<SkillFormStandard, string>> = {
  'frontmatter-readable': 'frontmatter the adapter generator reads',
  'name-format': 'name characters',
  'adapter-name-length': 'adapter name length',
  'name-matches-directory': 'name equal to its directory name',
  'description-not-empty': 'description not empty',
  'description-length': 'description length',
  'compatibility-not-empty': 'compatibility not empty',
  'compatibility-length': 'compatibility length',
  'modes-at-least-two': 'two or more modes declared',
  'modes-are-files': 'declared modes being files',
  'canonical-line-count': 'canonical file line count',
  'body-character-count': 'body character count',
  'evals-is-folder': 'evals being a folder',
  'evals-json-present': 'evals/evals.json for the skill',
  'evals-json-loads': 'evals.json the eval runner reads',
  'trigger-validation-loads': 'trigger-validation.json the eval runner reads',
  'evals-result-retained': 'a retained result of the eval cases',
  'skill-count': 'number of skills',
};

/**
 * The standards whose measurement is a reader's own reason for refusing a
 * file: the YAML reader's for a frontmatter, the eval runner's readers' for
 * an `evals.json` and a `trigger-validation.json`. Such a reason can span
 * lines (it may quote the text it refused), and it is the one measurement
 * {@link formatFinding} folds.
 */
const REASON_STANDARDS: ReadonlySet<SkillFormStandard> = new Set([
  'frontmatter-readable',
  'evals-json-loads',
  'trigger-validation-loads',
]);

/** One standard broken, by one skill or by the count of skills, with what an author needs to cure it. */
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
 * A reader's reason that spans lines is folded onto the one line, so every
 * finding stays one line of the gate's output. Every other measurement is
 * printed as the finding carries it: a quoted name is the name in the file,
 * with its white space as written.
 *
 * @param finding - The finding to print.
 * @returns The line.
 */
export function formatFinding(finding: SkillFormFinding): string {
  const measured = REASON_STANDARDS.has(finding.standard)
    ? finding.measured.replaceAll(/\s+/gu, ' ')
    : finding.measured;
  return (
    `${finding.file}: ${STANDARD_TITLES[finding.standard]}: ` +
    `measured ${measured}; limit ${finding.limit}`
  );
}
