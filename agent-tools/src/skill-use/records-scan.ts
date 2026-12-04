/**
 * Scan every session record of one repository.
 *
 * @remarks
 * The vendor keeps a project folder per working directory, named for it: a
 * session's record is `<project folder>/<session id>.jsonl`, and its
 * sub-agents' records are `<project folder>/<session id>/subagents/*.jsonl`.
 * A repository's checkouts are its primary checkout and its other worktrees,
 * inside the primary checkout or beside it. Its sessions therefore lie, for
 * each checkout, in the folder named for it and in every folder named for a
 * directory below it: the folders whose name is a checkout's key, or starts
 * with that key and a hyphen.
 *
 * A folder's name does not settle it: a sibling directory whose name starts
 * with a checkout's (`<checkout>-fork`, `<checkout>.bak`) has a folder name
 * of the same form. So a session is kept only when it was launched in a
 * checkout or below one: the first working directory its main record names
 * (or, where a session has no main record, its first sub-agent record's) is
 * a checkout or inside one. A session launched there that
 * later worked elsewhere is kept whole. A session launched elsewhere, one
 * whose record names no working directory, and one whose name is no session
 * id are passed over and counted. The working directory is compared and
 * never returned.
 *
 * Records are listed in name order and scanned one at a time, so a run reads
 * the same records in the same order whenever it is run. A session's lines
 * are the lines of its own record and of its sub-agents' records together,
 * and `authoring` is set over that whole: a skill edited by a sub-agent marks
 * the main agent's reads of it too.
 *
 * Any failed read rejects. The caller writes nothing then: a harvest replaces
 * the lines of every session it scanned, so half a scan would erase the rest.
 *
 * @packageDocumentation
 */

import type { SkillUseFileSystem } from './file-system.js';
import { identityOf, sessionKeyOf, withAuthoring, type UseLine } from './log-line.js';
import type { ScannedSessions } from './log-merge.js';
import { projectFolders, sessionsOf, type SessionRecords } from './session-records.js';
import { scanSessionRecord, type SessionScan } from './session-scan.js';
import type { SkillPopulation } from './skill-population.js';

/** What a scan of a repository's records is given. */
export interface RecordsScanInput {
  /** Absolute path of the vendor's session-records directory. */
  readonly projectsDir: string;
  /** Absolute path of every checkout of the repository, as a session record names a working directory. */
  readonly roots: readonly string[];
  readonly population: SkillPopulation;
  readonly fs: SkillUseFileSystem;
}

/** What a repository's records say. */
export interface RecordsScan {
  /** Project folders that hold a session of the repository. */
  readonly projectFolders: number;
  /** Main session records scanned. */
  readonly sessions: number;
  /** Main session records that hold a prompt the owner typed. */
  readonly sessionsWithOwnerPrompt: number;
  readonly subagentRecords: number;
  /** Sessions passed over because they were launched outside the primary checkout. */
  readonly sessionsElsewhere: number;
  /** Sessions passed over because their record names no working directory, or their name is no session id. */
  readonly sessionsPassedOver: number;
  readonly ownerPrompts: number;
  readonly ownerLines: number;
  /** Compactions of the main records. */
  readonly compactions: number;
  /** Uses found, each counted, before two of one identity are made one line. */
  readonly events: number;
  /**
   * The lines found, `authoring` set, in no particular order. Two uses that
   * share a time, a session, a user, a kind and a skill (two calls of one
   * message over the same skill's text) are one line by the log's identity,
   * and the first found is the one kept.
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

/** One record, scanned. */
interface ScannedRecord {
  readonly sessionId: string;
  readonly sessionKey: string;
  readonly subagentRecord: boolean;
  readonly scan: SessionScan;
}

/** What became of one session: scanned, or passed over and why. */
type SessionOutcome =
  | { readonly kind: 'scanned'; readonly records: readonly ScannedRecord[] }
  | { readonly kind: 'elsewhere' }
  | { readonly kind: 'passed-over' };

/**
 * Scan the records of every session of one repository.
 *
 * @param input - Where the records are, which folders may be the
 *   repository's, the checkout, the current skills and the read seam.
 * @returns What the records say, or `undefined` when the session-records
 *   directory does not exist.
 */
export async function scanRecords(input: RecordsScanInput): Promise<RecordsScan | undefined> {
  const folders = await projectFolders(input.fs, input.projectsDir, input.roots);
  if (folders === undefined) {
    return undefined;
  }
  const scans: ScannedRecord[] = [];
  const passed = { elsewhere: 0, 'passed-over': 0 };
  let foldersRead = 0;
  for (const folder of folders) {
    const before = scans.length;
    for (const session of await sessionsOf(input.fs, `${input.projectsDir}/${folder}`)) {
      const outcome = await scanSession(input, session);
      if (outcome.kind === 'scanned') {
        scans.push(...outcome.records);
      } else {
        passed[outcome.kind] += 1;
      }
    }
    foldersRead += scans.length > before ? 1 : 0;
  }
  return {
    projectFolders: foldersRead,
    sessionsElsewhere: passed.elsewhere,
    sessionsPassedOver: passed['passed-over'],
    ...summaryOf(scans),
  };
}

function summaryOf(
  scans: readonly ScannedRecord[],
): Omit<RecordsScan, 'projectFolders' | 'sessionsElsewhere' | 'sessionsPassedOver'> {
  const mainRecords = scans.filter((record) => !record.subagentRecord);
  const subagentRecords = scans.filter((record) => record.subagentRecord);
  const mains = mainRecords.map((record) => record.scan);
  const found = linesBySession(scans);
  const names = countsTogether(scans.map(({ scan }) => scan.notSkillsNow));
  return {
    sessions: mains.length,
    sessionsWithOwnerPrompt: mains.filter((scan) => scan.ownerPrompts > 0).length,
    subagentRecords: subagentRecords.length,
    ownerPrompts: sum(mains.map((scan) => scan.ownerPrompts)),
    ownerLines: sum(mains.map((scan) => scan.ownerLines)),
    compactions: sum(mains.map((scan) => scan.compactions)),
    events: found.length,
    lines: oncePerIdentity(found),
    scanned: {
      main: new Set(mainRecords.map((record) => record.sessionKey)),
      subagent: new Set(subagentRecords.map((record) => record.sessionKey)),
    },
    notSkillsNow: { names: names.size, occurrences: sum([...names.values()]) },
  };
}

/**
 * Scan one session: its first record settles where it was launched, and the
 * rest are read only when that is the primary checkout or inside it.
 */
async function scanSession(
  input: RecordsScanInput,
  session: SessionRecords,
): Promise<SessionOutcome> {
  const sessionKey = sessionKeyOf(session.sessionId);
  if (sessionKey === undefined) {
    return { kind: 'passed-over' };
  }
  const files = [
    ...(session.main === undefined ? [] : [{ path: session.main, subagentRecord: false }]),
    ...session.subagents.map((path) => ({ path, subagentRecord: true })),
  ];
  const records: ScannedRecord[] = [];
  for (const file of files) {
    const scan = await scanSessionRecord(
      { population: input.population, session: sessionKey, subagentRecord: file.subagentRecord },
      input.fs.readLines(file.path),
    );
    if (records.length === 0 && !isInside(input.roots, scan.cwd)) {
      return { kind: scan.cwd === undefined ? 'passed-over' : 'elsewhere' };
    }
    records.push({ sessionId: session.sessionId, sessionKey, scan, ...file });
  }
  return { kind: 'scanned', records };
}

/** Whether a working directory is one of the checkouts or lies inside one. */
function isInside(roots: readonly string[], cwd: string | undefined): boolean {
  return cwd !== undefined && roots.some((root) => cwd === root || cwd.startsWith(`${root}/`));
}

/** Every session's lines, each session's read and shell lines marked by what that session edited. */
function linesBySession(scans: readonly ScannedRecord[]): readonly UseLine[] {
  const sessions = new Map<string, { events: UseLine[]; authored: Set<string> }>();
  for (const { sessionId, scan } of scans) {
    const session = sessions.get(sessionId) ?? { events: [], authored: new Set() };
    sessions.set(sessionId, session);
    session.events.push(...scan.events);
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
