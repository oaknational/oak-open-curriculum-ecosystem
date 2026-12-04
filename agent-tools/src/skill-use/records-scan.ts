/**
 * Scan every session record of one repository, on every platform the tool
 * reads.
 *
 * @remarks
 * Each platform has a reader that finds the repository's sessions among its
 * records and scans them (`claude-records.ts`, `codex-records.ts`); what a
 * reader hands back is the same for both (`platform-records.ts`). This module
 * runs the readers and makes one result of what they found.
 *
 * A session's lines are the lines of its own record and of its sub-agents'
 * records together, and `authoring` is set over that whole: a skill edited by
 * a sub-agent marks the main agent's reads of it too. Every line carries the
 * platform its record is from.
 *
 * A platform whose records directory does not exist has no session: that is
 * an answer, and only the absence of every platform's directory leaves a
 * scan with nothing to say. Any failed read rejects. The caller writes
 * nothing then: a harvest replaces the lines of every session it scanned, so
 * half a scan would erase the rest.
 *
 * @packageDocumentation
 */

import { scanClaudeRecords } from './claude-records.js';
import { scanCodexRecords } from './codex-records.js';
import { identityOf, withAuthoring, type Platform, type UseLine } from './log-line.js';
import type { ScannedSessions } from './log-merge.js';
import type { PlatformRecords, ReaderInput, ScannedRecord } from './platform-records.js';

/** What a scan of a repository's records is given. */
export interface RecordsScanInput extends ReaderInput {
  /** Absolute path of Claude Code's session-records directory. */
  readonly projectsDir: string;
  /** Absolute path of the Codex home, which holds `sessions/`; `undefined` when none can be named. */
  readonly codexDir: string | undefined;
}

/** How many of one platform's records were scanned. */
export interface PlatformCount {
  /** Main session records scanned. */
  readonly sessions: number;
  readonly subagentRecords: number;
}

/** What a repository's records say. */
export interface RecordsScan {
  /** Claude Code project folders that hold a session of the repository. */
  readonly projectFolders: number;
  /** Main session records scanned, on every platform. */
  readonly sessions: number;
  /** Main session records that hold a prompt the owner typed. */
  readonly sessionsWithOwnerPrompt: number;
  readonly subagentRecords: number;
  /** The records scanned, platform by platform. */
  readonly platforms: Readonly<Record<Platform, PlatformCount>>;
  /** Sessions passed over because they were launched outside the repository's checkouts. */
  readonly sessionsElsewhere: number;
  /** Sessions passed over because their record names no working directory, or their name is no session id. */
  readonly sessionsPassedOver: number;
  /** Codex records left out because they are the platform's own reviewer's. */
  readonly helperRecords: number;
  /** Lines of the Codex records scanned that are not a record line: text that is not JSON, or JSON of another shape. */
  readonly linesNotRead: number;
  /** Compressed Codex records left out because this runtime cannot decompress them. */
  readonly compressedNotRead: number;
  readonly ownerPrompts: number;
  readonly ownerLines: number;
  /** Compactions of the main records. */
  readonly compactions: number;
  /** Uses found, each counted, before two of one identity are made one line. */
  readonly events: number;
  /**
   * The lines found, `authoring` set, in no particular order. Two uses that
   * share a time, a session, a platform, a user, a kind and a skill (two
   * calls of one message over the same skill's text) are one line by the
   * log's identity, and the first found is the one kept.
   */
  readonly lines: readonly UseLine[];
  /** The sessions scanned, as a log names them, by which of their records were scanned. */
  readonly scanned: ScannedSessions;
  /**
   * The names met that carry the prefix and are no skill now: how many
   * distinct names, and how often one was met. Counts only: such a name is
   * text from a record.
   */
  readonly notSkillsNow: { readonly names: number; readonly occurrences: number };
}

/**
 * Scan the records of every session of one repository.
 *
 * @param input - Where each platform's records are, the checkouts, the
 *   current skills and the read seam.
 * @returns What the records say, or `undefined` when no platform's records
 *   directory exists.
 */
export async function scanRecords(input: RecordsScanInput): Promise<RecordsScan | undefined> {
  const claudeFound = await scanClaudeRecords(input);
  const codexFound =
    input.codexDir === undefined
      ? undefined
      : await scanCodexRecords({ ...input, codexDir: input.codexDir });
  if (claudeFound === undefined && codexFound === undefined) {
    return undefined;
  }
  const claude = claudeFound ?? { ...NOTHING_FOUND, projectFolders: 0 };
  const codex = codexFound ?? NO_CODEX;
  return {
    projectFolders: claude.projectFolders,
    sessionsElsewhere: claude.elsewhere + codex.elsewhere,
    sessionsPassedOver: claude.passedOver + codex.passedOver,
    helperRecords: codex.helperRecords,
    linesNotRead: codex.linesNotRead,
    compressedNotRead: codex.compressedNotRead,
    ...summaryOf([...claude.records, ...codex.records]),
  };
}

/** What a platform with no records directory found. */
const NOTHING_FOUND: PlatformRecords = { records: [], elsewhere: 0, passedOver: 0 };
const NO_CODEX = { ...NOTHING_FOUND, helperRecords: 0, linesNotRead: 0, compressedNotRead: 0 };

type Summary = Omit<
  RecordsScan,
  | 'projectFolders'
  | 'sessionsElsewhere'
  | 'sessionsPassedOver'
  | 'helperRecords'
  | 'linesNotRead'
  | 'compressedNotRead'
>;

function summaryOf(records: readonly ScannedRecord[]): Summary {
  const mainRecords = records.filter((record) => !record.subagentRecord);
  const mains = mainRecords.map((record) => record.scan);
  const found = linesBySession(records);
  const names = countsTogether(records.map(({ scan }) => scan.notSkillsNow));
  return {
    sessions: mains.length,
    sessionsWithOwnerPrompt: mains.filter((scan) => scan.ownerPrompts > 0).length,
    subagentRecords: records.length - mainRecords.length,
    platforms: { claude: countOf(records, 'claude'), codex: countOf(records, 'codex') },
    ownerPrompts: sum(mains.map((scan) => scan.ownerPrompts)),
    ownerLines: sum(mains.map((scan) => scan.ownerLines)),
    compactions: sum(mains.map((scan) => scan.compactions)),
    events: found.length,
    lines: oncePerIdentity(found),
    scanned: { claude: scannedOn(records, 'claude'), codex: scannedOn(records, 'codex') },
    notSkillsNow: { names: names.size, occurrences: sum([...names.values()]) },
  };
}

function countOf(records: readonly ScannedRecord[], platform: Platform): PlatformCount {
  const own = records.filter((record) => record.platform === platform);
  const sessions = own.filter((record) => !record.subagentRecord).length;
  return { sessions, subagentRecords: own.length - sessions };
}

function scannedOn(
  records: readonly ScannedRecord[],
  platform: Platform,
): ScannedSessions[Platform] {
  const own = records.filter((record) => record.platform === platform);
  return {
    main: new Set(own.filter((record) => !record.subagentRecord).map((r) => r.sessionKey)),
    subagent: new Set(own.filter((record) => record.subagentRecord).map((r) => r.sessionKey)),
  };
}

/** Every session's lines, each carrying its platform, its read and shell lines marked by what that session edited. */
function linesBySession(records: readonly ScannedRecord[]): readonly UseLine[] {
  const sessions = new Map<string, { events: UseLine[]; authored: Set<string> }>();
  for (const { platform, sessionId, scan } of records) {
    const key = `${platform} ${sessionId}`;
    const session = sessions.get(key) ?? { events: [], authored: new Set() };
    sessions.set(key, session);
    session.events.push(...scan.events.map((event) => ({ ...event, platform })));
    scan.authored.forEach((skill) => session.authored.add(skill));
  }
  return [...sessions.values()].flatMap((session) =>
    withAuthoring(session.events, session.authored),
  );
}

function oncePerIdentity(lines: readonly UseLine[]): readonly UseLine[] {
  const byIdentity = new Map<string, UseLine>();
  for (const line of lines) {
    const identity = identityOf(line);
    if (!byIdentity.has(identity)) {
      byIdentity.set(identity, line);
    }
  }
  return [...byIdentity.values()];
}

function countsTogether(
  counts: readonly ReadonlyMap<string, number>[],
): ReadonlyMap<string, number> {
  const together = new Map<string, number>();
  for (const [name, count] of counts.flatMap((each) => [...each])) {
    together.set(name, (together.get(name) ?? 0) + count);
  }
  return together;
}

function sum(values: readonly number[]): number {
  return values.reduce((total, value) => total + value, 0);
}
