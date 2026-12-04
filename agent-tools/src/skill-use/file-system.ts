/**
 * Read-only filesystem seam for the `skill-use` topic.
 *
 * @remarks
 * Everything the topic reads goes through these four ports: the vendor's
 * session records, the skills estate of the primary checkout, and the use
 * logs as they stand. The composition root reads the real files while the
 * tests inject an in-memory tree; only the production adapter
 * (`file-system-node.ts`) touches `node:fs`. Writing is a separate seam
 * (`log-sink.ts`), so nothing that holds this one can change a file.
 *
 * The line port streams: a session record runs to a hundred megabytes, and
 * the scan needs one line at a time.
 *
 * @packageDocumentation
 */

/** Read-only filesystem seam for session records, the skills estate and the use logs. */
export interface SkillUseFileSystem {
  /**
   * List the directories directly inside a directory.
   *
   * @param directory - Absolute path of a directory.
   * @returns Their names, in any order, or `undefined` when the directory
   *   does not exist. Absence is an answer; any other failure rejects.
   */
  readonly listDirectories: (directory: string) => Promise<readonly string[] | undefined>;

  /**
   * List the regular files directly inside a directory.
   *
   * @param directory - Absolute path of a directory.
   * @returns Their names, in any order, or `undefined` when the directory
   *   does not exist. Absence is an answer; any other failure rejects.
   */
  readonly listFiles: (directory: string) => Promise<readonly string[] | undefined>;

  /**
   * Whether the line port can read a file compressed with zstd (one named
   * `.zst`). Where it cannot, a reader leaves such files out and counts them.
   */
  readonly readsCompressed: boolean;

  /**
   * Stream one file's lines.
   *
   * @param absolutePath - Absolute path of a file.
   * @returns Its lines, without terminators; may reject with any IO error.
   */
  readonly readLines: (absolutePath: string) => AsyncIterable<string>;

  /**
   * Read one file whole.
   *
   * @param absolutePath - Absolute path of a file.
   * @returns Its text, or `undefined` when no file is there. Absence is an
   *   answer; any other failure rejects.
   */
  readonly readText: (absolutePath: string) => Promise<string | undefined>;
}
