/**
 * What the use logs say, skill by skill.
 *
 * @remarks
 * Pure: log texts in, counts out. A row counts the lines of one log that fall
 * in scope. The counts are the ones a reader acts on: how often the owner
 * asked for the skill and how often its text then went unread, how often the
 * agent reached for it unasked, and how often its text was read at all
 * (`use-counts.ts`). Above the rows, the report says how many sessions the
 * lines it counts are of, on each platform: the lines of its rows and of the
 * logs with no skill that it lists, and no other.
 *
 * A line this version does not recognise (another version's line) or cannot
 * read is counted and passed over, whatever the scope; it never fails a
 * report.
 *
 * @packageDocumentation
 */

import { compareText } from './compare-text.js';
import {
  identityOf,
  platformOf,
  readLogLine,
  SESSION_LENGTH,
  type Platform,
  type UseLine,
} from './log-line.js';
import { countUse, type UseCounts } from './use-counts.js';

/** One row: a skill, or the folder of a log that holds no skill now, with its counts. */
export interface UseRow {
  readonly name: string;
  readonly counts: UseCounts;
}

/** The lines a report keeps to. */
interface ReportScope {
  /** A session id, the start of one, or a key as a log holds it; compared over the eight characters a log keeps. */
  readonly session?: string;
  /** The key of the Codex session a whole id names: its last eight characters. */
  readonly codexSession?: string;
  /** A day as `YYYY-MM-DD`: lines of that day (UTC) and later. */
  readonly since?: string;
  /** The one skill the report is kept to: no log with no skill is listed then. */
  readonly skill?: string;
}

/** What a report is built from. */
export interface ReportInput {
  /** Each current skill with its log's text; `undefined` where it has no log. */
  readonly logs: readonly { readonly skill: string; readonly text: string | undefined }[];
  /**
   * The leaf ids of every current skill; the skills of `logs` when omitted.
   * A report kept to one skill names the rest here, so a line for another
   * current skill in an old log is not taken for a line with no skill.
   */
  readonly currentSkills?: readonly string[];
  /** Each log whose folder holds no skill now, by that folder below the skills root. */
  readonly retiredLogs: readonly { readonly relativeDir: string; readonly text: string }[];
  readonly scope: ReportScope;
}

/** The report. */
export interface UseReport {
  /**
   * The sessions with a line in scope, platform by platform: the distinct
   * session keys of the lines the rows and the logs with no skill count. A
   * line that names no platform is Claude Code's.
   */
  readonly sessions: Readonly<Record<Platform, number>>;
  /** The skills with a line in scope, in name order. */
  readonly rows: readonly UseRow[];
  /** The skills with no line in scope, in name order. */
  readonly skillsWithNoLine: readonly string[];
  /** The logs whose folder holds no skill now and that hold a line naming no current skill, in folder order, counted over those lines; none in a report kept to one skill. */
  readonly logsWithNoSkill: readonly UseRow[];
  /** JSON records that are no line this version knows, across every log read. */
  readonly unrecognised: number;
  /** Lines that are not a JSON record, across every log read. */
  readonly unreadable: number;
}

/** One log, read: its recognised lines and how many lines were not read. */
interface LogRead {
  readonly lines: readonly UseLine[];
  readonly unrecognised: number;
  readonly unreadable: number;
}

function readLog(text: string): LogRead {
  const lines: UseLine[] = [];
  let unrecognised = 0;
  let unreadable = 0;
  for (const raw of text.split('\n')) {
    if (raw.trim().length === 0) {
      continue;
    }
    const reading = readLogLine(raw);
    if (reading.kind === 'recognised') {
      lines.push(reading.line);
    } else if (reading.kind === 'unrecognised') {
      unrecognised += 1;
    } else {
      unreadable += 1;
    }
  }
  return { lines, unrecognised, unreadable };
}

function inScope(line: UseLine, scope: ReportScope): boolean {
  if (
    scope.session !== undefined &&
    !line.session.startsWith(scope.session.slice(0, SESSION_LENGTH)) &&
    !(platformOf(line) === 'codex' && line.session === scope.codexSession)
  ) {
    return false;
  }
  return scope.since === undefined || line.at.slice(0, scope.since.length) >= scope.since;
}

/** A log read, with the name it is reported under. */
interface NamedLog {
  readonly name: string;
  readonly read: LogRead;
}

/** The lines, each record once: the first of a record is the one kept. */
function oncePerRecord(lines: readonly UseLine[]): readonly UseLine[] {
  return [...new Map([...lines].reverse().map((line) => [identityOf(line), line])).values()];
}

/** A log's lines in scope, under the name they are reported by. */
interface Counted {
  readonly name: string;
  readonly lines: readonly UseLine[];
}

function rowOf(counted: Counted): UseRow {
  return { name: counted.name, counts: countUse(counted.lines) };
}

/**
 * Build the report.
 *
 * @remarks
 * A skill's row counts the lines of its own log and the lines naming it in
 * any log that is no current skill's: a skill that moved leaves lines in the
 * log at its old folder, and they are its use. Each record is counted once.
 * A log with no skill is listed for the lines that name no current skill,
 * unless the report is kept to one skill. The sessions are counted over the
 * same lines as the rows and the logs listed.
 *
 * @param input - The logs' texts, the current skills and the scope.
 * @returns The rows, the skills with no line in scope, the logs with no
 *   skill, and how many lines were not read.
 */
export function buildUseReport(input: ReportInput): UseReport {
  const byName = (left: NamedLog, right: NamedLog): number => compareText(left.name, right.name);
  const current: readonly NamedLog[] = input.logs
    .map((log) => ({ name: log.skill, read: readLog(log.text ?? '') }))
    .sort(byName);
  const old: readonly NamedLog[] = input.retiredLogs
    .map((log) => ({ name: log.relativeDir, read: readLog(log.text) }))
    .sort(byName);
  const currentSkills = new Set(input.currentSkills ?? current.map((log) => log.name));
  const leftBehind = old.flatMap((log) => log.read.lines);
  const inside = (lines: readonly UseLine[]): readonly UseLine[] =>
    lines.filter((line) => inScope(line, input.scope));
  const skills: readonly Counted[] = current.map((log) => ({
    name: log.name,
    lines: inside(
      oncePerRecord([...log.read.lines, ...leftBehind.filter((line) => line.skill === log.name)]),
    ),
  }));
  const orphaned: readonly Counted[] =
    input.scope.skill === undefined
      ? old
          .map((log) => ({
            name: log.name,
            lines: log.read.lines.filter((line) => !currentSkills.has(line.skill)),
          }))
          .filter((log) => log.lines.length > 0)
          .map((log) => ({ name: log.name, lines: inside(log.lines) }))
      : [];
  const withLine = skills.filter((skill) => skill.lines.length > 0);
  return {
    sessions: sessionsOf([...withLine, ...orphaned].flatMap((counted) => counted.lines)),
    rows: withLine.map(rowOf),
    skillsWithNoLine: skills.filter((skill) => skill.lines.length === 0).map((skill) => skill.name),
    logsWithNoSkill: orphaned.map(rowOf),
    unrecognised: sum([...current, ...old].map((log) => log.read.unrecognised)),
    unreadable: sum([...current, ...old].map((log) => log.read.unreadable)),
  };
}

/** How many sessions the lines are of, on each platform. */
function sessionsOf(lines: readonly UseLine[]): Readonly<Record<Platform, number>> {
  const of = (platform: Platform): number =>
    new Set(lines.filter((line) => platformOf(line) === platform).map((line) => line.session)).size;
  return { claude: of('claude'), codex: of('codex') };
}

function sum(values: readonly number[]): number {
  return values.reduce((total, value) => total + value, 0);
}
