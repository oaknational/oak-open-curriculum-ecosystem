/**
 * The two parts of the standard role-adapter body a declaration deviates from, measured
 * across the estate's adapters on 2026-09-14: the canonical title (the template name in
 * title case) and the closing prose (one fixed paragraph pair per platform; twenty-one
 * Claude and twenty-five Codex adapters carry exactly these). The rest of the skeleton (the
 * frontmatter key order and the `name` field, the Claude pre-pointer line, the one-line
 * pointer sentence ending in a stop, Codex `sandbox_mode`, `approval_policy` and the
 * instructions block form, the registry entry shape) is constant across every adapter, is
 * not declared, and is the generator's to hold (closure item 6, 2b-ii). A declaration
 * carries only deviations from what is here. A Claude adapter whose body is
 * its template's System prompt block carries no title, pre-pointer line or pointer, and
 * closes with the provenance comment here in place of the standard closing.
 *
 * @packageDocumentation
 */

import type { SubagentPlatform } from './declaration-scalars.js';

/** The closing prose a standard role adapter carries after its pointer, per platform. */
export const STANDARD_CLOSINGS: Readonly<Record<SubagentPlatform, string>> = {
  claude: [
    'This file is a thin Claude Code adapter. The canonical reviewer instructions live in the',
    'template referenced above.',
    '',
    'Mode: Observe, analyse and report. Do not modify code.',
  ].join('\n'),
  codex: [
    'This file is a thin Codex adapter. The canonical reviewer instructions live in',
    'the template referenced above.',
    '',
    'Mode: Observe, analyse and report. Do not modify code.',
  ].join('\n'),
};

/**
 * The one line a Claude adapter carries between its title and its pointer, measured across
 * the 29 Claude adapters on 2026-09-14 (one shape); a Codex adapter carries nothing before
 * its pointer. The generator renders no other line there (the #77 round-two findings): a
 * declaration has no place to carry one.
 */
export const CLAUDE_PRE_POINTER = 'All file paths are relative to the repository root.';

/**
 * The closing a Claude adapter carries after its System prompt body: an HTML comment naming
 * the block's home, since the body has no pointer to name it, and that the file is generated.
 *
 * @param templatePath - The template's repo-relative path.
 */
export function systemPromptClosing(templatePath: string): string {
  return [
    `<!-- Generated from the System prompt block of ${templatePath},`,
    'carried verbatim because this role does not read its template. Edit the template',
    'and run pnpm portability:fix; never edit this file. -->',
  ].join('\n');
}

/** The title a standard adapter carries: the adapter name in title case. */
export function canonicalAdapterTitle(name: string): string {
  return name
    .split('-')
    .map((word) => `${word.slice(0, 1).toUpperCase()}${word.slice(1)}`)
    .join(' ');
}
