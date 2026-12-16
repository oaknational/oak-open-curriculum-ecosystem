import type { TSESLint } from '@typescript-eslint/utils';

import { sizeRules } from '../configs/foundations-size-rules.js';

const README = 'packages/foundations/README.md';

const SIZE = 'packages/foundations/README.md#a-function-or-a-file-over-its-value';

/**
 * Where a rule's reports are sent, when another section says more than the general one.
 * Each link is written whole: the validator of the foundations looks for its section.
 */
const SECTIONS: ReadonlyMap<string | null, string> = new Map([
  ...Object.getOwnPropertyNames(sizeRules).map((rule) => [rule, SIZE] as const),
  ['import-x/no-extraneous-dependencies', 'packages/foundations/README.md#nothing-leaves'],
  ['@oaknational/no-throw-statement', 'packages/foundations/README.md#no-exception-inside'],
]);

/** What is said after a report whose own text advises what the foundations refuse. */
const CORRECTIONS: ReadonlyMap<string | null, string> = new Map([
  [
    'import-x/no-extraneous-dependencies',
    ' In the foundations, remove the import or build what is needed; do not add the package.',
  ],
]);

function linked({ message, ruleId }: TSESLint.Linter.LintMessage): string {
  const ended = /[.!?]$/u.test(message) ? message : `${message}.`;
  const section = SECTIONS.get(ruleId) ?? 'packages/foundations/README.md#what-the-lint-refuses';
  return `${ended}${CORRECTIONS.get(ruleId) ?? ''} How: ${section}`;
}

/**
 * Ends each report with the section of the foundations' README that says how
 * it is mended. The rules of ESLint and its plugins word their own messages,
 * and none names a section; a report that names one already is left as it is.
 */
export function withFoundationsLink(
  messages: readonly TSESLint.Linter.LintMessage[],
): TSESLint.Linter.LintMessage[] {
  return messages.map((message) =>
    message.message.includes(`${README}#`) ? message : { ...message, message: linked(message) },
  );
}

/**
 * Lints each file as it is written, under its own name, and adds the link to
 * every report. A rule keeps its name and its fix.
 */
export const foundationsLinkProcessor: TSESLint.Processor.ProcessorModule = {
  meta: { name: 'foundations-link', version: '1.0.0' },
  supportsAutofix: true,
  preprocess: (text) => [text],
  postprocess: (messages) => withFoundationsLink(messages.flat()),
};
