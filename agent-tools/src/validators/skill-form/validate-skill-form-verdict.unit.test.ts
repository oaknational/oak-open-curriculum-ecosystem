/**
 * Unit tests for the skill-form validator's verdict: the inspection's result
 * goes in, the exit code and the lines to print come out.
 *
 * @remarks
 * The lines are read for the values the inspection carried (a count, a
 * finding's file, a reason), never for their prose.
 */

import { err, ok } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { SKILL_COUNT_FILE } from './validate-skill-form-count.js';
import { describeVerdict } from './validate-skill-form-verdict.js';

/** Limits no count in these tests reaches, so the count adds no finding of its own. */
const ROOMY = { ceiling: 100, cap: 100 };

describe('describeVerdict', () => {
  it('exits 0 with one line that carries both counts when nothing was found', () => {
    const verdict = describeVerdict(
      ok({ skillCount: 41, evalsFolderCount: 7, findings: [] }),
      ROOMY,
    );

    expect(verdict.exitCode).toBe(0);
    expect(verdict.errorLines).toEqual([]);
    expect(verdict.outputLines).toHaveLength(1);
    expect(verdict.outputLines[0]).toContain('41');
    expect(verdict.outputLines[0]).toContain('7');
  });

  it('exits 1 and prints every finding when a skill breaks a standard', () => {
    const verdict = describeVerdict(
      ok({
        skillCount: 2,
        evalsFolderCount: 1,
        findings: [
          {
            file: 'first/SKILL-CANONICAL.md',
            standard: 'description-length',
            measured: 'first-measured',
            limit: 'first-limit',
          },
          {
            file: 'second/evals/evals.json',
            standard: 'evals-json-present',
            measured: 'second-measured',
            limit: 'second-limit',
          },
        ],
      }),
      ROOMY,
    );

    const printed = verdict.errorLines.join('\n');
    expect(verdict.exitCode).toBe(1);
    expect(verdict.outputLines).toEqual([]);
    expect(printed).toContain('first/SKILL-CANONICAL.md');
    expect(printed).toContain('first-measured');
    expect(printed).toContain('second/evals/evals.json');
    expect(printed).toContain('second-limit');
  });

  it('exits 1 on the count alone when every skill is well formed but there are too many', () => {
    const verdict = describeVerdict(ok({ skillCount: 12, evalsFolderCount: 0, findings: [] }), {
      ceiling: 11,
      cap: 11,
    });

    const printed = verdict.errorLines.join('\n');
    expect(verdict.exitCode).toBe(1);
    expect(verdict.outputLines).toEqual([]);
    expect(printed).toContain(SKILL_COUNT_FILE);
    expect(printed).toContain('11');
  });

  it('prints the count finding after the findings on the skills', () => {
    const verdict = describeVerdict(
      ok({
        skillCount: 12,
        evalsFolderCount: 0,
        findings: [
          {
            file: 'a/SKILL-CANONICAL.md',
            standard: 'description-length',
            measured: 'a-measured',
            limit: 'a-limit',
          },
        ],
      }),
      { ceiling: 11, cap: 11 },
    );

    const findingLines = verdict.errorLines.filter(
      (line) => line.includes('a/SKILL-CANONICAL.md') || line.includes(SKILL_COUNT_FILE),
    );
    expect(verdict.exitCode).toBe(1);
    expect(findingLines).toHaveLength(2);
    expect(findingLines[0]).toContain('a/SKILL-CANONICAL.md');
    expect(findingLines[1]).toContain(SKILL_COUNT_FILE);
  });

  it('exits 2 and prints every reason when the scan could not be made', () => {
    const verdict = describeVerdict(err(['the first reason', 'the second reason']), ROOMY);

    const printed = verdict.errorLines.join('\n');
    expect(verdict.exitCode).toBe(2);
    expect(verdict.outputLines).toEqual([]);
    expect(printed).toContain('the first reason');
    expect(printed).toContain('the second reason');
  });
});
