/**
 * What git tracks, path by path with its mode: whether a path is a file, a
 * symbolic link or a submodule, which a listing of paths alone does not say.
 *
 * @packageDocumentation
 */

import { collect, err, map, ok, type Result } from '@oaknational/result';

import {
  gitRunAt,
  parseTrackedFiles,
  type GitReadFailure,
  type GitRunOutput,
} from './repository-paths.js';

/** What git tracks at one path. */
export interface TrackedEntry {
  readonly path: string;
  /** git's mode: `100644` or `100755` for a file, `120000` for a symbolic link, `160000` for a submodule. */
  readonly mode: string;
}

/** A record of `git ls-files -s -z`: the mode, the object and the stage, then a tab and the path. */
const TRACKED_RECORD = /^(\d{6}) [0-9a-f]+ [0-3]\t(.+)$/su;

/**
 * Read what `git ls-files -s -z` gave back: every tracked path with its mode.
 *
 * @remarks
 * The path is all that follows the first tab, so a space, a newline or a tab
 * inside it survives. A path git lists at several stages, in an unfinished
 * merge, is one entry, of the first mode listed. A record of any other form is
 * a failure that names the record, never an entry left out.
 *
 * @param output - What the run of git gave back.
 * @returns The entries in git's order, or why the listing cannot be used.
 */
export function parseTrackedEntries(
  output: GitRunOutput,
): Result<readonly TrackedEntry[], GitReadFailure> {
  const records = parseTrackedFiles(output);
  return records.ok ? map(collect(records.value.map(parseRecord)), firstOfEachPath) : records;
}

/** List every tracked path, with its mode, of the repository at `repoRoot`. */
export function listTrackedEntries(
  repoRoot: string,
): Result<readonly TrackedEntry[], GitReadFailure> {
  return parseTrackedEntries(gitRunAt(repoRoot)(['ls-files', '-s', '-z'], ''));
}

function parseRecord(record: string): Result<TrackedEntry, GitReadFailure> {
  const [, mode, path] = TRACKED_RECORD.exec(record) ?? [];
  if (mode === undefined || path === undefined) {
    const stderr = `git listed ${JSON.stringify(record)}, which is not a mode, an object, a stage and a path`;
    return err({ kind: 'git-failed', status: 0, stderr });
  }
  return ok({ path, mode });
}

function firstOfEachPath(entries: readonly TrackedEntry[]): readonly TrackedEntry[] {
  const byPath = new Map<string, TrackedEntry>();
  for (const entry of entries) {
    if (!byPath.has(entry.path)) {
      byPath.set(entry.path, entry);
    }
  }
  return [...byPath.values()];
}
