import { createReadStream, type Dirent } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';

import { nodeArcMetricsFileSystem } from '../arc-metrics/file-system-node.js';

import type { SkillUseFileSystem } from './file-system.js';
import { nodeZstdDecompressor, zstdLines, type MakeDecompressor } from './zstd-text.js';

/**
 * Production read seam for the `skill-use` topic: the only file in the topic
 * that reads `node:fs`.
 *
 * @remarks
 * Lines are streamed by the `arc-metrics` adapter, which reads the same
 * vendor records and splits on the newline alone (`node:readline` also splits
 * on two characters JSON leaves unescaped, and so tears the entries that hold
 * them). A file named `.zst` is decompressed as it is read, and split the
 * same way (`zstd-text.ts`): Codex compresses its older records in place. On
 * a runtime with no zstd the seam says it reads no compressed file, and a
 * reader leaves those out and counts them. A directory or file that is not
 * there answers `undefined`, per the seam's contract; any other failure
 * propagates.
 */
export const nodeSkillUseFileSystem: SkillUseFileSystem = fileSystemOver(nodeZstdDecompressor);

function fileSystemOver(decompressor: MakeDecompressor | undefined): SkillUseFileSystem {
  return {
    readsCompressed: decompressor !== undefined,
    listDirectories: (directory) => namesIn(directory, (entry) => entry.isDirectory()),
    listFiles: (directory) => namesIn(directory, (entry) => entry.isFile()),
    readLines: (absolutePath) =>
      decompressor !== undefined && absolutePath.endsWith(COMPRESSED_SUFFIX)
        ? zstdLines(createReadStream(absolutePath), decompressor)
        : nodeArcMetricsFileSystem.readLines(absolutePath),
    readText: (absolutePath) => readFile(absolutePath, 'utf8').catch(undefinedWhenAbsent),
  };
}

const COMPRESSED_SUFFIX = '.zst';

async function namesIn(
  directory: string,
  wanted: (entry: Dirent) => boolean,
): Promise<readonly string[] | undefined> {
  const entries = await readdir(directory, { withFileTypes: true }).catch(undefinedWhenAbsent);
  return entries?.filter(wanted).map((entry) => entry.name);
}

/** `undefined` for the failure of reading what is not there; any other failure is thrown on. */
function undefinedWhenAbsent(error: unknown): undefined {
  if (isAbsence(error)) {
    return undefined;
  }
  throw error;
}

/** Whether a failure says nothing is at the path: no such entry, or a parent that is not a directory. */
function isAbsence(error: unknown): boolean {
  if (typeof error !== 'object' || error === null || !('code' in error)) {
    return false;
  }
  return error.code === 'ENOENT' || error.code === 'ENOTDIR';
}
