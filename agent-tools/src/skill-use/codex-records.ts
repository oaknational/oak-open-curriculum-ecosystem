/**
 * The Codex reader: scan every Codex session record of one repository.
 *
 * @remarks
 * Codex keeps its records under its home directory (`$CODEX_HOME`, by
 * default `.codex` under the home directory), in `sessions/` and the folders
 * below it by date: one file per thread, `rollout-<time>-<thread id>.jsonl`,
 * which it later compresses in place to `.jsonl.zst`. Both are read; where a
 * thread has both, the uncompressed one is.
 *
 * A record's first line says which session its thread belongs to, what kind
 * of thread it is, and where it was started (`codex-line.ts`). So the reader
 * first reads every record's first line and nothing more, and groups the
 * threads by session. A session is kept by the rule every reader follows:
 * the working directory its own thread was started in (or, where a session
 * has no thread of its own among the records, its first sub-agent's) is one
 * of the repository's checkouts or inside one. A session started elsewhere
 * is passed over and counted, and none of its records is read further. The
 * working directory is compared and never returned.
 *
 * A session's key is the last eight characters of its id
 * (`codexSessionKeyOf`): a Codex id begins with the time it was made, so the
 * first eight do not tell two sessions apart.
 *
 * Where the read seam cannot decompress, the compressed records are left out
 * and counted, and the run says so.
 *
 * Records are listed in name order, which is time order, and sessions are
 * taken in the order of their first record.
 *
 * @packageDocumentation
 */

import { codexSessionKeyOf, readCodexLine, threadOf, type CodexThread } from './codex-line.js';
import { scanCodexRecord } from './codex-scan.js';
import { compareText } from './compare-text.js';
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
  /** Compressed records left out because the read seam cannot decompress them. */
  readonly compressedNotRead: number;
}

const SESSIONS_DIRECTORY = 'sessions';
const RECORD_NAME = /^rollout-.*\.jsonl(?:\.zst)?$/u;
const COMPRESSED_SUFFIX = '.zst';
/** How far below `sessions/` records are looked for: the vendor's tree is year, month, day. */
const DEPTH_LIMIT = 6;

/** One record and the thread its first line describes. */
interface ThreadRecord {
  readonly path: string;
  readonly thread: CodexThread;
}

/** What became of one session. */
type SessionOutcome =
  | {
      readonly kind: 'scanned';
      readonly records: readonly ScannedRecord[];
      readonly notRead: number;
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
 *   failed read rejects.
 */
export async function scanCodexRecords(
  input: CodexRecordsInput,
): Promise<CodexRecords | undefined> {
  const paths = await recordPaths(input.fs, `${input.codexDir}/${SESSIONS_DIRECTORY}`, 0);
  if (paths === undefined) {
    return undefined;
  }
  const wanted = withoutCompressedCopies(paths);
  const readable = input.fs.readsCompressed ? wanted : wanted.filter((path) => !isCompressed(path));
  const { sessions, unread } = await sessionsOf(input.fs, readable);
  const records: ScannedRecord[] = [];
  const counts = {
    elsewhere: 0,
    passedOver: unread,
    helperRecords: 0,
    linesNotRead: 0,
    compressedNotRead: wanted.length - readable.length,
  };
  for (const [sessionId, threads] of sessions) {
    const outcome = await scanSession(input, sessionId, threads);
    if (outcome.kind === 'scanned') {
      records.push(...outcome.records);
      counts.linesNotRead += outcome.notRead;
      counts.helperRecords += threads.length - outcome.records.length;
    } else {
      counts[outcome.kind === 'elsewhere' ? 'elsewhere' : 'passedOver'] += 1;
    }
  }
  return { records, ...counts };
}

/** The records' threads by session, in the order of each session's first record, and how many records open with no thread. */
async function sessionsOf(
  fs: SkillUseFileSystem,
  paths: readonly string[],
): Promise<{
  readonly sessions: ReadonlyMap<string, readonly ThreadRecord[]>;
  readonly unread: number;
}> {
  const sessions = new Map<string, ThreadRecord[]>();
  let unread = 0;
  for (const path of paths) {
    const thread = await threadAt(fs, path);
    if (thread === undefined) {
      unread += 1;
    } else {
      sessions.set(thread.sessionId, [...(sessions.get(thread.sessionId) ?? []), { path, thread }]);
    }
  }
  return { sessions, unread };
}

/** Every record below a directory, in path order; `undefined` when the directory is not there. */
async function recordPaths(
  fs: SkillUseFileSystem,
  directory: string,
  depth: number,
): Promise<readonly string[] | undefined> {
  const files = await fs.listFiles(directory);
  if (files === undefined) {
    return undefined;
  }
  const paths = files
    .filter((name) => RECORD_NAME.test(name))
    .map((name) => `${directory}/${name}`);
  const below = depth < DEPTH_LIMIT ? ((await fs.listDirectories(directory)) ?? []) : [];
  for (const name of below) {
    paths.push(...((await recordPaths(fs, `${directory}/${name}`, depth + 1)) ?? []));
  }
  return paths.sort(compareText);
}

/** The records, less each compressed one whose uncompressed copy is also there. */
function withoutCompressedCopies(paths: readonly string[]): readonly string[] {
  const all = new Set(paths);
  return paths.filter(
    (path) => !isCompressed(path) || !all.has(path.slice(0, -COMPRESSED_SUFFIX.length)),
  );
}

const isCompressed = (path: string): boolean => path.endsWith(COMPRESSED_SUFFIX);

/** The thread a record's first line describes: nothing after that line is read. */
async function threadAt(fs: SkillUseFileSystem, path: string): Promise<CodexThread | undefined> {
  for await (const text of fs.readLines(path)) {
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
  const launch = (used.find(({ thread }) => thread.kind === 'main') ?? threads[0])?.thread;
  if (sessionKey === undefined || launch?.cwd === undefined) {
    return { kind: 'passed-over' };
  }
  if (!isInside(input.roots, launch.cwd)) {
    return { kind: 'elsewhere' };
  }
  const records: ScannedRecord[] = [];
  let notRead = 0;
  for (const { path, thread } of used) {
    const subagentRecord = thread.kind === 'subagent';
    const scan = await scanCodexRecord(
      {
        population: input.population,
        session: sessionKey,
        subagentRecord,
        ownerTyped: thread.ownerTyped,
      },
      input.fs.readLines(path),
    );
    notRead += scan.linesNotRead;
    records.push({ platform: 'codex', sessionId, sessionKey, subagentRecord, scan });
  }
  return { kind: 'scanned', records, notRead };
}
