/**
 * Where Codex keeps its session records, and which of them a run reads.
 *
 * @remarks
 * Codex keeps its records under its home directory (`$CODEX_HOME`, by
 * default `.codex` under the home directory), in `sessions/` and the folders
 * below it by date: one file per thread, `rollout-<time>-<thread id>.jsonl`,
 * which it later compresses in place to `.jsonl.zst`. Both are listed; where
 * a thread has both, the uncompressed one is. Listing only: nothing of a
 * record is read here.
 *
 * @packageDocumentation
 */

import { compareText } from './compare-text.js';
import type { SkillUseFileSystem } from './file-system.js';

const SESSIONS_DIRECTORY = 'sessions';
const RECORD_NAME = /^rollout-.*\.jsonl(?:\.zst)?$/u;
const COMPRESSED_SUFFIX = '.zst';
/** How far below `sessions/` records are looked for: the vendor's tree is year, month, day. */
const DEPTH_LIMIT = 6;

/** The records of a Codex home that a run may read, and the compressed ones it cannot. */
export interface CodexRecordPaths {
  /** The records the read seam can read, in name order, which is time order. */
  readonly readable: readonly string[];
  /** How many compressed records are left out because the read seam cannot decompress. */
  readonly compressedNotRead: number;
}

/**
 * List the records of a Codex home.
 *
 * @param fs - The read seam.
 * @param codexDir - Absolute path of the Codex home: the directory that holds `sessions/`.
 * @returns The records, or `undefined` when the home holds no `sessions`
 *   directory.
 */
export async function codexRecordPaths(
  fs: SkillUseFileSystem,
  codexDir: string,
): Promise<CodexRecordPaths | undefined> {
  const paths = await recordPaths(fs, `${codexDir}/${SESSIONS_DIRECTORY}`, 0);
  if (paths === undefined) {
    return undefined;
  }
  const wanted = withoutCompressedCopies(paths);
  const readable = fs.readsCompressed ? wanted : wanted.filter((path) => !isCompressed(path));
  return { readable, compressedNotRead: wanted.length - readable.length };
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
