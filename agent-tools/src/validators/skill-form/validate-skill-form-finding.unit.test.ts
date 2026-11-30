/**
 * Unit tests for how a skill-form finding prints.
 *
 * @remarks
 * The line is read for the values the finding carries, never for its prose.
 */

import { describe, expect, it } from 'vitest';

import { formatFinding } from './validate-skill-form-finding.js';

/** The standards whose measurement is a reader's own reason, which can span lines. */
const REASON_STANDARDS: readonly (
  'frontmatter-readable' | 'evals-json-loads' | 'trigger-validation-loads'
)[] = ['frontmatter-readable', 'evals-json-loads', 'trigger-validation-loads'];

describe('formatFinding', () => {
  it('names the file, the measurement and the limit', () => {
    const line = formatFinding({
      file: 'some/skill/SKILL-CANONICAL.md',
      standard: 'description-length',
      measured: 'the-measured-value',
      limit: 'the-limit-value',
    });

    expect(line).toContain('some/skill/SKILL-CANONICAL.md');
    expect(line).toContain('the-measured-value');
    expect(line).toContain('the-limit-value');
  });

  it('prints two findings that differ only in the standard differently', () => {
    const finding = {
      file: 'some/skill/SKILL-CANONICAL.md',
      measured: 'the-measured-value',
      limit: 'the-limit-value',
    };

    expect(formatFinding({ ...finding, standard: 'description-length' })).not.toEqual(
      formatFinding({ ...finding, standard: 'compatibility-length' }),
    );
  });

  it.each(REASON_STANDARDS)(
    'folds a reason that spans lines onto the one line (%s)',
    (standard) => {
      const line = formatFinding({
        file: 'some/skill/SKILL-CANONICAL.md',
        standard,
        measured: 'the reader refused:\n\n  at line 2',
        limit: 'the-limit-value',
      });

      expect(line).toContain('the reader refused: at line 2');
      expect(line).not.toContain('\n');
    },
  );

  it('prints a quoted measurement as it is, its white space untouched', () => {
    const quotedName = JSON.stringify('two  spaces\u00a0and a no-break space');

    const line = formatFinding({
      file: 'some/skill/SKILL-CANONICAL.md',
      standard: 'name-format',
      measured: quotedName,
      limit: 'the-limit-value',
    });

    expect(line).toContain(quotedName);
  });
});
