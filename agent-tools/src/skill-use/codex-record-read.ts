/**
 * Read one Codex record, or find that it cannot be read.
 *
 * @remarks
 * A record's read can fail part-way: Codex compresses its older records in
 * place, and a compressed record cut off, or one that holds no byte, fails
 * as it is decompressed. One such record must not end a run over thousands.
 * Only a failure of the read itself is taken here: one thrown by what is
 * made of the lines still rejects. The failure's own text is dropped, since
 * it names the record's path, which lies under the home directory.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';

import type { SkillUseFileSystem } from './file-system.js';

/** Why a record gave nothing: its read failed. Nothing more is said, since the failure names the path. */
export type RecordNotRead = 'read-failed';

/**
 * Read one record through the read seam.
 *
 * @param fs - The read seam.
 * @param path - Absolute path of the record.
 * @param take - What is made of the record's lines. It may stop early.
 * @returns What `take` made of the lines when every line it asked for was
 *   read; otherwise that the read failed, with nothing of what was made of
 *   the lines read before the failure.
 */
export async function readRecord<T>(
  fs: SkillUseFileSystem,
  path: string,
  take: (lines: AsyncIterable<string>) => Promise<T>,
): Promise<Result<T, RecordNotRead>> {
  const outcome = { failed: false };
  async function* lines(): AsyncIterable<string> {
    try {
      yield* fs.readLines(path);
    } catch {
      outcome.failed = true;
    }
  }
  const value = await take(lines());
  return outcome.failed ? err('read-failed') : ok(value);
}
