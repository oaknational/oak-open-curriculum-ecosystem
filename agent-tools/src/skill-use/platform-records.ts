/**
 * What a platform's reader hands the shared scan: the records it scanned, and
 * the sessions it passed over.
 *
 * @remarks
 * Each platform keeps its session records in its own place and its own shape,
 * and has its own reader (`claude-records.ts`, `codex-records.ts`). Every
 * reader settles which sessions are the repository's by the same rule, and
 * yields the same thing for each record it scans: a {@link SessionScan}. From
 * there on (the lines, the logs, the report) nothing is platform-specific.
 *
 * @packageDocumentation
 */

import type { SkillUseFileSystem } from './file-system.js';
import type { Platform } from './log-line.js';
import type { SessionScan } from './session-scan.js';
import type { SkillPopulation } from './skill-population.js';

/** What every reader is given. */
export interface ReaderInput {
  /** Absolute path of every checkout of the repository, as a session record names a working directory. */
  readonly roots: readonly string[];
  readonly population: SkillPopulation;
  readonly fs: SkillUseFileSystem;
}

/** One record, scanned. */
export interface ScannedRecord {
  readonly platform: Platform;
  /** The id of the session the record belongs to: a sub-agent's record carries its parent session's. */
  readonly sessionId: string;
  /** The key a log names that session by. */
  readonly sessionKey: string;
  readonly subagentRecord: boolean;
  readonly scan: SessionScan;
}

/** What one platform's reader found. */
export interface PlatformRecords {
  readonly records: readonly ScannedRecord[];
  /** Sessions passed over because they were launched outside the repository's checkouts. */
  readonly elsewhere: number;
  /** Sessions passed over because their record names no working directory, or their name is no session id. */
  readonly passedOver: number;
}

/**
 * Whether a working directory is one of the checkouts or lies inside one: the
 * rule by which every reader keeps a session.
 *
 * @param roots - Absolute path of every checkout of the repository.
 * @param cwd - The working directory a record names, when it names one.
 * @returns `true` when the directory is a checkout or below one.
 */
export function isInside(roots: readonly string[], cwd: string | undefined): boolean {
  return cwd !== undefined && roots.some((root) => cwd === root || cwd.startsWith(`${root}/`));
}
