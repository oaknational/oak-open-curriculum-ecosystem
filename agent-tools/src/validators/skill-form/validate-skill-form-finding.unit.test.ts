/**
 * Unit tests for how a skill-form finding prints.
 *
 * @remarks
 * The line is read for the values the finding carries, never for its prose.
 */

import { describe, expect, it } from 'vitest';

import { formatFinding } from './validate-skill-form-finding.js';

describe('formatFinding', () => {
  it('names the file, the measurement and the limit', () => {
    const line = formatFinding({
      file: 'some/skill/SKILL-CANONICAL.md',
      standard: 'name-length',
      measured: 'the-measured-value',
      limit: 'the-limit-value',
    });

    expect(line).toContain('some/skill/SKILL-CANONICAL.md');
    expect(line).toContain('the-measured-value');
    expect(line).toContain('the-limit-value');
  });

  it('folds a measurement that spans lines onto the one line', () => {
    const line = formatFinding({
      file: 'some/skill/SKILL-CANONICAL.md',
      standard: 'frontmatter-readable',
      measured: 'unreadable YAML frontmatter:\n\n  at line 2',
      limit: 'the-limit-value',
    });

    expect(line).toContain('unreadable YAML frontmatter: at line 2');
    expect(line).not.toContain('\n');
  });
});
