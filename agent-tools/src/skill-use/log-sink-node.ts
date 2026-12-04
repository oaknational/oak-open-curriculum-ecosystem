/**
 * Production write seam for the `skill-use` topic.
 *
 * @remarks
 * A log is written whole, by the shared atomic writer
 * (`collaboration-state/atomic-file.ts`): the new text goes to a temporary
 * file beside the log, which is then renamed over it, so a reader holds the
 * old text or the new and never part of either. The log and its folder are
 * held private to the invoking user (0o600 and 0o700), as
 * `core/owner-only-append.ts` holds the files it appends to. The folder is
 * made private before the write and the temporary file is created private,
 * so the text is at no moment readable by anyone else.
 *
 * Neither the log nor its folder may be a link or any other special entry:
 * a mode change follows a link, and a use log is written only where the
 * estate says it lies. Each is looked at without following it, and the write
 * refuses, changing nothing, when one is not what it should be.
 *
 * On a platform that gives the process no uid a mode cannot make a file
 * owner-only, so the write refuses before touching anything, by the same rule
 * the owner-only append states ({@link invokingUid}).
 *
 * The seam is built over six small operations so its steps are proven
 * against recorded ones; {@link nodeLogSink} binds them to git and `node:fs`,
 * and is the only place this topic runs a process or changes a file.
 *
 * @packageDocumentation
 */

import { spawnSync } from 'node:child_process';
import { chmod, lstat, mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';

import { err, ok, type Result } from '@oaknational/result';

import { writeTextAtomically } from '../collaboration-state/atomic-file.js';
import { errorCodeOf } from '../core/error-code.js';
import { invokingUid } from '../core/owner-only-append.js';

import type { IgnoreCheck, LogSink, LogWriteFailure } from './log-sink.js';

const DIRECTORY_MODE = 0o700;
const FILE_MODE = 0o600;
/** The refusal's code when a log or its folder is a link or another special entry. */
const NOT_A_REGULAR_FILE = 'NOT_A_REGULAR_FILE';

/** What lies at a path, looked at without following a link. */
export type EntryKind = 'file' | 'directory' | 'other' | 'absent';

/** The operations the write seam is built over. */
export interface LogSinkOps {
  /** The invoking user's uid; `undefined` on a platform without POSIX ownership. */
  readonly uid: number | undefined;
  /**
   * Run git in a checkout, discarding its output.
   *
   * @returns Its exit status, or `undefined` when git did not run to an exit.
   */
  readonly gitStatus: (cwd: string, args: readonly string[]) => number | undefined;
  /** What lies at a path, never following a link: a link is `other`. */
  readonly entryKind: (path: string) => Promise<EntryKind>;
  /** Create a directory and any missing parents; the mode applies to what it creates. */
  readonly makeDirectory: (path: string, mode: number) => Promise<void>;
  readonly setMode: (path: string, mode: number) => Promise<void>;
  /** Replace a file's text whole, through a file created with the mode: a reader sees the old text or the new. */
  readonly writeAtomically: (path: string, text: string, mode: number) => Promise<void>;
}

/**
 * The write seam over a set of operations.
 *
 * @param ops - The operations: git, and the file changes.
 * @returns The seam. None of its ports throws.
 */
export function logSinkOver(ops: LogSinkOps): LogSink {
  return {
    checkIgnored: (repoRoot, relativePath) =>
      ignoreCheckOf(ops.gitStatus(repoRoot, ['check-ignore', '-q', '--', relativePath])),
    write: (absolutePath, text) =>
      guarded(ops, async () => {
        const directory = dirname(absolutePath);
        if (
          !(await isPlain(ops, directory, 'directory')) ||
          !(await isPlain(ops, absolutePath, 'file'))
        ) {
          return err({ code: NOT_A_REGULAR_FILE });
        }
        await ops.makeDirectory(directory, DIRECTORY_MODE);
        await ops.setMode(directory, DIRECTORY_MODE);
        await ops.writeAtomically(absolutePath, text, FILE_MODE);
        return ok(undefined);
      }),
    holdPrivate: (absolutePath) =>
      guarded(ops, async () => {
        const kind = await ops.entryKind(absolutePath);
        if (kind === 'absent') {
          return ok(undefined);
        }
        const directory = dirname(absolutePath);
        if (kind !== 'file' || !(await isPlain(ops, directory, 'directory'))) {
          return err({ code: NOT_A_REGULAR_FILE });
        }
        await ops.setMode(directory, DIRECTORY_MODE);
        await ops.setMode(absolutePath, FILE_MODE);
        return ok(undefined);
      }),
  };
}

/** Whether a path holds nothing yet, or the plain entry wanted there. */
async function isPlain(
  ops: LogSinkOps,
  path: string,
  wanted: 'file' | 'directory',
): Promise<boolean> {
  const kind = await ops.entryKind(path);
  return kind === 'absent' || kind === wanted;
}

/** What `git check-ignore -q` says by its exit status: 0 ignored, 1 not ignored, anything else no answer. */
function ignoreCheckOf(status: number | undefined): IgnoreCheck {
  if (status === 0) {
    return { ignored: true };
  }
  if (status === 1) {
    return { ignored: false, reason: 'git does not ignore it' };
  }
  const why = status === undefined ? 'git did not run' : `exit ${String(status)}`;
  return { ignored: false, reason: `git could not say whether it ignores it (${why})` };
}

/** Run file changes for a user the platform can make an owner, and turn a thrown failure into its code. */
async function guarded(
  ops: LogSinkOps,
  change: () => Promise<Result<void, LogWriteFailure>>,
): Promise<Result<void, LogWriteFailure>> {
  const uid = invokingUid(ops);
  if (!uid.ok) {
    return err({ code: uid.error.code });
  }
  try {
    return await change();
  } catch (error) {
    return err({ code: error instanceof Error ? (errorCodeOf(error) ?? 'UNKNOWN') : 'UNKNOWN' });
  }
}

async function entryKindOf(path: string): Promise<EntryKind> {
  try {
    const stat = await lstat(path);
    if (stat.isFile()) {
      return 'file';
    }
    return stat.isDirectory() ? 'directory' : 'other';
  } catch (error) {
    if (error instanceof Error && errorCodeOf(error) === 'ENOENT') {
      return 'absent';
    }
    throw error;
  }
}

/** The real binding: git through an argument list, never a shell, and `node:fs`. */
export const nodeLogSink: LogSink = logSinkOver({
  get uid() {
    return process.getuid?.();
  },
  gitStatus: (cwd, args) =>
    spawnSync('git', [...args], { cwd, stdio: 'ignore' }).status ?? undefined,
  entryKind: entryKindOf,
  makeDirectory: async (path, mode) => {
    await mkdir(path, { recursive: true, mode });
  },
  setMode: (path, mode) => chmod(path, mode),
  writeAtomically: (path, text, mode) => writeTextAtomically(path, text, { mode }),
});
