/**
 * How a use report is printed.
 *
 * @packageDocumentation
 */

import { counted } from './counted.js';
import type { UseReport } from './report.js';
import { formatUseTable } from './use-table.js';

/** The scope a report was asked for, as it is printed. */
export interface PrintedScope {
  /** The session, as a log names it. */
  readonly session?: string;
  /** The key of the Codex session a whole id names. */
  readonly codexSession?: string;
  readonly since?: string;
  readonly skill?: string;
}

/** A report with what it was asked for. */
export interface ReportView {
  readonly scope: PrintedScope;
  /** How many skills' logs were looked for. */
  readonly skills: number;
  readonly report: UseReport;
}

/**
 * The report as text.
 *
 * @param view - The report and its scope.
 * @returns The lines of the report, each ended.
 */
export function formatReportText(view: ReportView): string {
  const { report } = view;
  const lines = [
    `skill-use report: ${counted(view.skills, 'skill')}, ${String(report.rows.length)} with a line in scope`,
    ...scopeLines(view.scope),
    `sessions with a line in scope: claude ${String(report.sessions.claude)}, codex ${String(report.sessions.codex)}`,
    '',
    report.rows.length === 0
      ? 'no use log holds a line in scope; `agent-tools skill-use harvest` fills the logs'
      : formatUseTable('skill', report.rows),
    ...(report.skillsWithNoLine.length === 0
      ? []
      : ['', `skills with no line in scope: ${report.skillsWithNoLine.join(', ')}`]),
    ...(report.logsWithNoSkill.length === 0
      ? []
      : ['', 'logs with no skill:', formatUseTable('folder', report.logsWithNoSkill)]),
    ...notReadLines(report),
  ];
  return lines.map((line) => `${line}\n`).join('');
}

function scopeLines(scope: PrintedScope): readonly string[] {
  const parts = [
    ...(scope.session === undefined ? [] : [`session ${scope.session}`]),
    ...(scope.codexSession === undefined ? [] : [`or Codex session ${scope.codexSession}`]),
    ...(scope.since === undefined ? [] : [`since ${scope.since}`]),
    ...(scope.skill === undefined ? [] : [`skill ${scope.skill}`]),
  ];
  return parts.length === 0 ? [] : [`scope: ${parts.join('; ')}`];
}

function notReadLines(report: UseReport): readonly string[] {
  return report.unrecognised + report.unreadable === 0
    ? []
    : [
        '',
        `lines not read: ${String(report.unrecognised)} unrecognised, ${String(report.unreadable)} unreadable`,
      ];
}

/**
 * The report as JSON.
 *
 * @param view - The report and its scope.
 * @returns The scope and the report as one object, indented, with a final
 *   line break.
 */
export function formatReportJson(view: ReportView): string {
  return `${JSON.stringify({ scope: view.scope, ...view.report }, null, 2)}\n`;
}
