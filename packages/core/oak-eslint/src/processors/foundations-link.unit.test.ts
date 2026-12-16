import type { TSESLint } from '@typescript-eslint/utils';
import { describe, expect, it } from 'vitest';

import { withFoundationsLink } from './foundations-link.js';

/** What the processor adds to the reports of a lint run over the Capability Foundations. */

const LINK_START = ' How: packages/foundations/README.md#';

function report(ruleId: string | null, message: string): TSESLint.Linter.LintMessage {
  return { ruleId, message, severity: 2, source: null, line: 1, column: 1 };
}

/** The section a report is sent to, and what stands between its own text and the link. */
function sentTo(ruleId: string, message = 'Too much.'): readonly (string | undefined)[] {
  const [linked] = withFoundationsLink([report(ruleId, message)]);
  const [text, section] = linked?.message.split(LINK_START) ?? [];
  return [section, text?.slice(message.length)];
}

function endingOf(ruleId: string | null): string | undefined {
  const [linked] = withFoundationsLink([report(ruleId, 'Too much.')]);
  return linked?.message.slice('Too much.'.length);
}

describe('withFoundationsLink', () => {
  it.each(['complexity', 'prefer-const', null])('keeps the text of %s and adds a link', (id) => {
    expect(endingOf(id)?.startsWith(LINK_START)).toBe(true);
    expect(endingOf(id)?.length).toBeGreaterThan(LINK_START.length);
  });

  it('sends a limit on size and any other rule to different sections', () => {
    expect(endingOf('complexity')).not.toBe(endingOf('prefer-const'));
  });

  it('sends a package the manifest does not list to what a manifest may list', () => {
    expect(sentTo('import-x/no-extraneous-dependencies')).toStrictEqual([
      'nothing-leaves',
      ' In the foundations, remove the import or build what is needed; do not add the package.',
    ]);
  });

  it('sends a throw to how a failure is answered', () => {
    expect(sentTo('@oaknational/no-throw-statement')).toStrictEqual(['no-exception-inside', '']);
  });

  it.each(['Too much.', 'Too much?', 'Too much!'])('ends no sentence twice: %s', (text) => {
    expect(sentTo('prefer-const', text)).toStrictEqual(['what-the-lint-refuses', '']);
  });

  it('ends a sentence that a rule left open', () => {
    expect(sentTo('prefer-const', "Run 'add one'")).toStrictEqual(['what-the-lint-refuses', '.']);
  });

  it('sends a report of no rule where it sends any other rule', () => {
    expect(endingOf(null)).toBe(endingOf('prefer-const'));
  });

  it('sends a rule named as a member every object has where it sends any other rule', () => {
    expect(endingOf('constructor')).toBe(endingOf('prefer-const'));
  });

  it('leaves a report that names its section as it is', () => {
    const linked = report('no-restricted-imports', `Refused.${LINK_START}nothing-leaves`);

    expect(withFoundationsLink([linked])).toStrictEqual([linked]);
  });

  it('answers no reports with none', () => {
    expect(withFoundationsLink([])).toStrictEqual([]);
  });
});
