/**
 * How a harvest's summary is printed: counts, and names of current skills. Never a
 * project folder's name, a path under the home directory, or prompt text.
 *
 * @packageDocumentation
 */

import { counted } from './counted.js';
import type { HarvestSummary } from './harvest-summary.js';
import { formatUseTable } from './use-table.js';

/**
 * The summary as text.
 *
 * @param summary - What the harvest read and did.
 * @returns The lines of the summary, each ended; a dry run's also holds the
 *   use found, skill by skill.
 */
export function formatHarvestText(summary: HarvestSummary): string {
  const lines = [
    summary.dryRun ? 'skill-use harvest (dry run: nothing written)' : 'skill-use harvest',
    `project folders read: ${String(summary.projectFolders)}`,
    `sessions scanned: ${String(summary.sessions)} (claude ${String(summary.platforms.claude.sessions)}, codex ${String(summary.platforms.codex.sessions)}; ${String(summary.sessionsWithOwnerPrompt)} with an owner prompt)`,
    ...optional(
      'sessions passed over, launched outside the primary checkout',
      summary.sessionsElsewhere,
    ),
    ...optional(
      'sessions passed over, naming no working directory or no session id',
      summary.sessionsPassedOver,
    ),
    `sub-agent records scanned: ${String(summary.subagentRecords)} (claude ${String(summary.platforms.claude.subagentRecords)}, codex ${String(summary.platforms.codex.subagentRecords)})`,
    ...optional("Codex records left out, the platform's own reviewer's", summary.helperRecords),
    ...optional('Codex record lines not read', summary.recordLinesNotRead),
    ...optional('Codex tool calls not read as a command or a patch', summary.toolCallsNotRead),
    ...optional(
      'Codex compressed records NOT READ, this Node runtime has no zstd',
      summary.compressedRecordsNotRead,
    ),
    ...optional('Codex records NOT READ, their read failed', summary.recordsNotRead),
    `owner prompts seen: ${String(summary.ownerPrompts)} (${counted(summary.ownerLines, 'typed line')})`,
    `compaction boundaries: ${String(summary.compactions)}`,
    `events found: ${String(summary.events)}`,
    ...optional(
      'events that share a line with another (same time, user, kind and skill)',
      summary.collapsed,
    ),
    `lines added: ${String(summary.added)}, corrected: ${String(summary.corrected)}, removed: ${String(summary.removed)}`,
    ...optional('lines kept that were not read', summary.keptUnread),
    ...optional(
      'lines taken out of logs with no skill, rebuilt where the skill is now',
      summary.takenFromOldLogs,
    ),
    `${summary.dryRun ? 'log files that would be written' : 'log files written'}: ${String(summary.logsChanged)}`,
    ...summary.skills
      .filter((skill) => skill.added + skill.corrected + skill.removed > 0)
      .map(
        (skill) =>
          `  ${skill.skill}: ${String(skill.added)} added, ${String(skill.corrected)} corrected, ${String(skill.removed)} removed`,
      ),
    `names met that are not skills now: ${String(summary.notSkillsNow.names)} (${counted(summary.notSkillsNow.occurrences, 'occurrence')})`,
    ...(summary.dryRun ? foundUseLines(summary) : []),
  ];
  return lines.map((line) => `${line}\n`).join('');
}

/** A count's line, when the count is not zero. */
function optional(label: string, count: number): readonly string[] {
  return count === 0 ? [] : [`${label}: ${String(count)}`];
}

/** A dry run's table: the use found, as the report counts it. */
function foundUseLines(summary: HarvestSummary): readonly string[] {
  const found = summary.skills.filter((skill) => skill.found > 0);
  return [
    '',
    'use found, by skill:',
    formatUseTable(
      'skill',
      found.map((skill) => ({ name: skill.skill, counts: skill.counts })),
    ),
  ];
}

/**
 * The summary as JSON.
 *
 * @param summary - What the harvest read and did.
 * @returns The summary object, indented, with a final line break.
 */
export function formatHarvestJson(summary: HarvestSummary): string {
  return `${JSON.stringify(summary, null, 2)}\n`;
}
