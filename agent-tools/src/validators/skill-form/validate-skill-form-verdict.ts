/**
 * The verdict of the skill-form validator: the exit code and the lines to
 * print, as a pure function of the inspection's result and the limits on the
 * number of skills.
 *
 * @remarks
 * Exit 0: every skill read meets every standard and the count is allowed. Exit
 * 1: at least one finding.
 * Exit 2: the scan could not be made. The entry file
 * (`validate-skill-form.ts`) prints the lines and exits with the code; it
 * decides nothing.
 *
 * @packageDocumentation
 */

import type { Result } from '@oaknational/result';

import { findSkillCountFinding, type SkillCountLimits } from './validate-skill-form-count.js';
import type { SkillEstateReport } from './validate-skill-form-estate.js';
import { formatFinding } from './validate-skill-form-finding.js';

/** The name the validator prints its lines under. */
const TOOL = 'validate-skill-form';

/** What an author is told beneath the findings. */
const GUIDANCE =
  'Each line names the file, the standard, what was measured and the limit. The limits on ' +
  '`name` and `compatibility` are those of the Agent Skills specification ' +
  '(https://agentskills.io/specification), the name judged with the estate prefix a platform ' +
  "loads it under. The limits on `description` are the estate's own, in " +
  '.agent/rules/skill-naming-and-description-quality.md: 250 characters, and 400 for a skill ' +
  'whose `metadata.modes` names two or more of its files; `evals/evals.json` is the eval home of ' +
  '.agent/directives/validation-strategy.md. For a skill, edit its file until it is inside ' +
  'the limit: this validator has no exemption. For the number of skills, do what the ' +
  'finding says: the ceiling ratchets down to the cap and is not raised to fit ' +
  '(validate-skill-form-count.ts says how).';

/** The exit code of a run and the lines it prints. */
export interface SkillFormVerdict {
  /** 0 for a pass, 1 for findings, 2 for a scan that could not be made. */
  readonly exitCode: 0 | 1 | 2;
  /** The lines for standard output. */
  readonly outputLines: readonly string[];
  /** The lines for standard error. */
  readonly errorLines: readonly string[];
}

/**
 * The verdict on one inspection of the estate.
 *
 * @param inspection - The report, or the reasons the scan could not be made.
 * @param skillCountLimits - The ceiling and the cap the number of skills is held to.
 * @returns The exit code and the lines: one summary line on a pass, every
 * finding on a failure (the count's own finding last), every reason on a
 * refusal.
 */
export function describeVerdict(
  inspection: Result<SkillEstateReport, readonly string[]>,
  skillCountLimits: SkillCountLimits,
): SkillFormVerdict {
  if (!inspection.ok) {
    return {
      exitCode: 2,
      outputLines: [],
      errorLines: [
        `✖ ${TOOL}: the scan could not be made:`,
        ...inspection.error.map((reason) => `  ${reason}`),
      ],
    };
  }
  const { skillCount, evalsFolderCount } = inspection.value;
  const countFinding = findSkillCountFinding(skillCount, skillCountLimits);
  const findings =
    countFinding === undefined
      ? inspection.value.findings
      : [...inspection.value.findings, countFinding];
  const scanned = `${String(skillCount)} skills, ${String(evalsFolderCount)} with an evals folder`;
  if (findings.length === 0) {
    return {
      exitCode: 0,
      outputLines: [`✓ ${TOOL}: every skill meets the form standards (${scanned})`],
      errorLines: [],
    };
  }
  return {
    exitCode: 1,
    outputLines: [],
    errorLines: [
      `✖ ${TOOL}: ${String(findings.length)} finding(s) (${scanned}):`,
      ...findings.map((finding) => `  ${formatFinding(finding)}`),
      '',
      GUIDANCE,
    ],
  };
}
