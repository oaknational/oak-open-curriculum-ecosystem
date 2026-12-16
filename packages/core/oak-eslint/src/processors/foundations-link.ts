import type { TSESLint } from '@typescript-eslint/utils';

import { sizeRules } from '../configs/foundations-size-rules.js';

const README_SECTION = 'packages/foundations/README.md#';

function linkFor(ruleId: string | null): string {
  return ruleId !== null && Object.hasOwn(sizeRules, ruleId)
    ? 'How: packages/foundations/README.md#a-function-or-a-file-over-its-value'
    : 'How: packages/foundations/README.md#what-the-lint-refuses';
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
    message.message.includes(README_SECTION)
      ? message
      : { ...message, message: `${message.message} ${linkFor(message.ruleId)}` },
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
