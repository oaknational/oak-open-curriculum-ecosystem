/**
 * Write seam for the `skill-use` topic: the one way a use log changes.
 *
 * @remarks
 * A use log is machine-local. It sits in a skill's folder in the primary
 * checkout, where a tracked file would travel with the repository, so before
 * any log is written the harvest asks git whether it ignores the path, and
 * writes nothing when it does not. Both halves are ports here so the tests
 * hold a recording sink; only the production binding (`log-sink-node.ts`)
 * runs git or touches `node:fs`.
 *
 * No port throws. A failure carries a code or a reason, never a path or
 * an error message, which can name one.
 *
 * @packageDocumentation
 */

import type { Result } from '@oaknational/result';

/** Whether git ignores a path, and when it does not, why the answer is no. */
export type IgnoreCheck =
  { readonly ignored: true } | { readonly ignored: false; readonly reason: string };

/** Why a log was not written: an error code or a refusal code. */
export interface LogWriteFailure {
  readonly code: string;
}

/** Write seam for the use logs. */
export interface LogSink {
  /**
   * Ask git whether it ignores a path in a checkout.
   *
   * @param repoRoot - Absolute path of the checkout.
   * @param relativePath - The path, relative to the checkout, with forward slashes.
   * @returns `ignored`, or not with the reason: git does not ignore the path
   *   (a tracked file is not ignored either), or git could not say.
   */
  readonly checkIgnored: (repoRoot: string, relativePath: string) => IgnoreCheck;

  /**
   * Replace a log's text, whole, and hold the file and its folder private to
   * the invoking user.
   *
   * @param absolutePath - Absolute path of the log file; its folder is
   *   created if absent.
   * @param text - The log's whole text.
   * @returns Success, or the failure's code. A reader never sees part of the
   *   new text: the file holds the old text or the new. A log, or a log
   *   folder, that is a link is refused and nothing is changed.
   */
  readonly write: (absolutePath: string, text: string) => Promise<Result<void, LogWriteFailure>>;

  /**
   * Hold a log that is already there, and its folder, private to the
   * invoking user, without changing its text.
   *
   * @param absolutePath - Absolute path of the log file.
   * @returns Success (also where there is no log), or the failure's code. A
   *   log that is a link is refused, and no mode is changed through it.
   */
  readonly holdPrivate: (absolutePath: string) => Promise<Result<void, LogWriteFailure>>;
}
