/**
 * The Codex reader: scan every Codex session record of one repository.
 *
 * @remarks
 * Codex keeps one record per thread under its home directory
 * (`codex-record-paths.ts`). A record's first line says which session its
 * thread belongs to, what kind of thread it is, and where it was started
 * (`codex-line.ts`). So the reader first reads every record's first line and
 * nothing more, and groups the threads by session. A session is kept by the
 * rule every reader follows: the working directory its own thread was
 * started in (or, where a session has no thread of its own among the
 * records, its first sub-agent's) is one of the repository's checkouts or
 * inside one. A session started elsewhere is passed over and counted, and
 * none of its records is read further. The working directory is compared and
 * never returned.
 *
 * A session's key is the last eight characters of its id
 * (`codexSessionKeyOf`): a Codex id begins with the time it was made, so the
 * first eight do not tell two sessions apart.
 *
 * A record that cannot be read whole does not end the run. Its read may fail
 * (a compressed record cut off part-way, or one that holds no byte), or the
 * read seam may be unable to decompress it. Such a record is left out and
 * counted, and none of the lines read before a failure is kept. A record may
 * also hold a line that is no record line, as one cut off inside a line
 * does: its other lines are scanned and that line is counted. The reader
 * says which sessions it therefore did not read whole
 * ({@link CodexRecords.sessionsNotWhole}), so that a harvest removes and
 * changes no earlier line of theirs. A record that names no thread may be
 * any session's, as one whose read failed before its first line may. The
 * failure itself is never passed on: its text names the record's path.
 *
 * Records are listed in name order, which is time order, and sessions are
 * taken in the order of their first record.
 *
 * @packageDocumentation
 */

import { codexSessionKeyOf, readCodexLine, threadOf, type CodexThread } from './codex-line.js';
import { codexRecordPaths } from './codex-record-paths.js';
import { readRecord } from './codex-record-read.js';
import { scanCodexRecord } from './codex-scan.js';
import type { SkillUseFileSystem } from './file-system.js';
import {
  isInside,
  type PlatformRecords,
  type ReaderInput,
  type ScannedRecord,
} from './platform-records.js';

/** What the Codex reader is given. */
export interface CodexRecordsInput extends ReaderInput {
  /** Absolute path of the Codex home: the directory that holds `sessions/`. */
  readonly codexDir: string;
}

/** What the Codex reader found. */
export interface CodexRecords extends PlatformRecords {
  /** Records left out because they are the platform's own reviewer's. */
  readonly helperRecords: number;
  /** Lines of the records scanned that are no record line. */
  readonly linesNotRead: number;
  /** Tool calls of the records scanned that are of a form the reader does not read. */
  readonly callsNotRead: number;
  /** Compressed records left out because the read seam cannot decompress them. */
  readonly compressedNotRead: number;
  /** Records left out because their read failed. */
  readonly recordsNotRead: number;
  /**
   * The keys of the sessions with a record or a line that was not read;
   * `'unknown'` when a record names no session, or was not read as far as
   * the line that names it, so that it may be any session's.
   */
  readonly sessionsNotWhole: ReadonlySet<string> | 'unknown';
}

/** One record and the thread its first line describes. */
interface ThreadRecord {
  readonly path: string;
  readonly thread: CodexThread;
}

/** What became of one session. */
type SessionOutcome =
  | {
      readonly kind: 'scanned';
      readonly sessionKey: string;
      readonly records: readonly ScannedRecord[];
      readonly linesNotRead: number;
      readonly callsNotRead: number;
      readonly helperRecords: number;
      readonly recordsNotRead: number;
    }
  | { readonly kind: 'elsewhere' }
  | { readonly kind: 'passed-over' };

/**
 * Scan the Codex records of every session of one repository.
 *
 * @param input - The Codex home, the checkouts, the current skills and the
 *   read seam.
 * @returns What the records hold, or `undefined` when the Codex home holds
 *   no `sessions` directory: no Codex here, and so no Codex session. A
 *   failed listing rejects; a record whose read fails is left out and
 *   counted.
 */
export async function scanCodexRecords(
  input: CodexRecordsInput,
): Promise<CodexRecords | undefined> {
  const paths = await codexRecordPaths(input.fs, input.codexDir);
  if (paths === undefined) {
    return undefined;
  }
  const { sessions, unread, failed } = await sessionsOf(input.fs, paths.readable);
  const records: ScannedRecord[] = [];
  const notWhole = new Set<string>();
  const counts = {
    elsewhere: 0,
    passedOver: unread,
    helperRecords: 0,
    linesNotRead: 0,
    callsNotRead: 0,
    recordsNotRead: failed,
  };
  for (const [sessionId, threads] of sessions) {
    const outcome = await scanSession(input, sessionId, threads);
    if (outcome.kind !== 'scanned') {
      counts[outcome.kind === 'elsewhere' ? 'elsewhere' : 'passedOver'] += 1;
      continue;
    }
    records.push(...outcome.records);
    counts.linesNotRead += outcome.linesNotRead;
    counts.callsNotRead += outcome.callsNotRead;
    counts.helperRecords += outcome.helperRecords;
    counts.recordsNotRead += outcome.recordsNotRead;
    if (outcome.recordsNotRead + outcome.linesNotRead > 0) {
      notWhole.add(outcome.sessionKey);
    }
  }
  return {
    records,
    ...counts,
    compressedNotRead: paths.compressedNotRead,
    sessionsNotWhole: failed + unread + paths.compressedNotRead > 0 ? 'unknown' : notWhole,
  };
}

/** The records' threads by session, in the order of each session's first record; how many records open with no thread; and how many failed to read. */
async function sessionsOf(
  fs: SkillUseFileSystem,
  paths: readonly string[],
): Promise<{
  readonly sessions: ReadonlyMap<string, readonly ThreadRecord[]>;
  readonly unread: number;
  readonly failed: number;
}> {
  const sessions = new Map<string, ThreadRecord[]>();
  let unread = 0;
  let failed = 0;
  for (const path of paths) {
    const reading = await readRecord(fs, path, firstThread);
    const thread = reading.ok ? reading.value : undefined;
    if (thread === undefined) {
      unread += reading.ok ? 1 : 0;
      failed += reading.ok ? 0 : 1;
    } else {
      sessions.set(thread.sessionId, [...(sessions.get(thread.sessionId) ?? []), { path, thread }]);
    }
  }
  return { sessions, unread, failed };
}

/** The thread a record's first line describes: nothing after that line is read. */
async function firstThread(lines: AsyncIterable<string>): Promise<CodexThread | undefined> {
  for await (const text of lines) {
    const reading = readCodexLine(text);
    if (reading.kind !== 'blank') {
      return reading.kind === 'line' ? threadOf(reading.line) : undefined;
    }
  }
  return undefined;
}

/**
 * Scan one session: its own thread settles where it was started, and its
 * records are read only when that is a checkout or inside one.
 */
async function scanSession(
  input: CodexRecordsInput,
  sessionId: string,
  threads: readonly ThreadRecord[],
): Promise<SessionOutcome> {
  const sessionKey = codexSessionKeyOf(sessionId);
  const used = threads.filter(({ thread }) => thread.kind !== 'helper');
  const launch = (used.find(({ thread }) => thread.kind === 'main') ?? used[0])?.thread;
  if (sessionKey === undefined || launch?.cwd === undefined) {
    return { kind: 'passed-over' };
  }
  if (!isInside(input.roots, launch.cwd)) {
    return { kind: 'elsewhere' };
  }
  const scanned = await scanThreads(input, { sessionId, sessionKey }, used);
  return {
    kind: 'scanned',
    sessionKey,
    ...scanned,
    helperRecords: threads.length - used.length,
    recordsNotRead: used.length - scanned.records.length,
  };
}

/** Scan a session's records, leaving out each whose read fails. */
async function scanThreads(
  input: CodexRecordsInput,
  session: { readonly sessionId: string; readonly sessionKey: string },
  threads: readonly ThreadRecord[],
): Promise<{
  readonly records: readonly ScannedRecord[];
  readonly linesNotRead: number;
  readonly callsNotRead: number;
}> {
  const records: ScannedRecord[] = [];
  let linesNotRead = 0;
  let callsNotRead = 0;
  for (const { path, thread } of threads) {
    const subagentRecord = thread.kind === 'subagent';
    const context = {
      population: input.population,
      session: session.sessionKey,
      subagentRecord,
      ownerTyped: thread.ownerTyped,
    };
    const reading = await readRecord(input.fs, path, (lines) => scanCodexRecord(context, lines));
    if (reading.ok) {
      linesNotRead += reading.value.linesNotRead;
      callsNotRead += reading.value.callsNotRead;
      records.push({ platform: 'codex', ...session, subagentRecord, scan: reading.value });
    }
  }
  return { records, linesNotRead, callsNotRead };
}
