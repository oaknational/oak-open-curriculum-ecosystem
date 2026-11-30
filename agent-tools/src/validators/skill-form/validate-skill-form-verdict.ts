/**
 * The verdict of the skill-form validator: the exit code and the lines to
 * print, as a pure function of the inspection's result.
 *
 * @remarks
 * Exit 0: every skill read meets every standard. Exit 1: at least one finding.
 * Exit 2: the scan could not be made. The entry file
 * (`validate-skill-form.ts`) prints the lines and exits with the code; it
 * decides nothing.
 *
 * @packageDocumentation
 */

import type { Result } from '@oaknational/result';

import type { SkillEstateReport } from './validate-skill-form-estate.js';
import { formatFinding } from './validate-skill-form-finding.js';

/** The name the validator prints its lines under. */
const TOOL = 'validate-skill-form';

/** What an author is told beneath the findings. */
const GUIDANCE =
  'Each line names the file, the standard, what was measured and the limit. The limits on ' +
  '`name`, `description` and `compatibility` are those of the Agent Skills specification ' +
  '(https://agentskills.io/specification), the name judged with the estate prefix a platform ' +
  'loads it under; `evals/evals.json` is the eval home of ' +
  '.agent/directives/validation-strategy.md. Edit the file until it is inside the limit: ' +
  'this validator has no baseline and no exemption.';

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
 * @returns The exit code and the lines: one summary line on a pass, every
 * finding on a failure, every reason on a refusal.
 */
export function describeVerdict(
  inspection: Result<SkillEstateReport, readonly string[]>,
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
  const { skillCount, evalsFolderCount, findings } = inspection.value;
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
