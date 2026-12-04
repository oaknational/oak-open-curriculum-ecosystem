/**
 * The Claude Code reader: scan every Claude Code session record of one
 * repository.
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
 * the same records in the same order whenever it is run.
 *
 * @packageDocumentation
 */

import { sessionKeyOf } from './log-line.js';
import {
  isInside,
  type PlatformRecords,
  type ReaderInput,
  type ScannedRecord,
} from './platform-records.js';
import { projectFolders, sessionsOf, type SessionRecords } from './session-records.js';
import { scanSessionRecord } from './session-scan.js';

/** What the Claude Code reader is given. */
export interface ClaudeRecordsInput extends ReaderInput {
  /** Absolute path of the vendor's session-records directory. */
  readonly projectsDir: string;
}

/** What the Claude Code reader found. */
export interface ClaudeRecords extends PlatformRecords {
  /** Project folders that hold a session of the repository. */
  readonly projectFolders: number;
}

/** What became of one session: scanned, or passed over and why. */
type SessionOutcome =
  | { readonly kind: 'scanned'; readonly records: readonly ScannedRecord[] }
  | { readonly kind: 'elsewhere' }
  | { readonly kind: 'passed-over' };

/**
 * Scan the Claude Code records of every session of one repository.
 *
 * @param input - Where the records are, the checkouts, the current skills
 *   and the read seam.
 * @returns What the records hold, or `undefined` when the session-records
 *   directory does not exist. A failed read rejects.
 */
export async function scanClaudeRecords(
  input: ClaudeRecordsInput,
): Promise<ClaudeRecords | undefined> {
  const folders = await projectFolders(input.fs, input.projectsDir, input.roots);
  if (folders === undefined) {
    return undefined;
  }
  const records: ScannedRecord[] = [];
  const passed = { elsewhere: 0, 'passed-over': 0 };
  let foldersRead = 0;
  for (const folder of folders) {
    const before = records.length;
    for (const session of await sessionsOf(input.fs, `${input.projectsDir}/${folder}`)) {
      const outcome = await scanSession(input, session);
      if (outcome.kind === 'scanned') {
        records.push(...outcome.records);
      } else {
        passed[outcome.kind] += 1;
      }
    }
    foldersRead += records.length > before ? 1 : 0;
  }
  return {
    records,
    projectFolders: foldersRead,
    elsewhere: passed.elsewhere,
    passedOver: passed['passed-over'],
  };
}

/**
 * Scan one session: its first record settles where it was launched, and the
 * rest are read only when that is a checkout or inside one.
 */
async function scanSession(
  input: ClaudeRecordsInput,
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
    records.push({
      platform: 'claude',
      sessionId: session.sessionId,
      sessionKey,
      subagentRecord: file.subagentRecord,
      scan,
    });
  }
  return { kind: 'scanned', records };
}
