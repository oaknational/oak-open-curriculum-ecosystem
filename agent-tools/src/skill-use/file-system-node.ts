import type { Dirent } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';

import { nodeArcMetricsFileSystem } from '../arc-metrics/file-system-node.js';

import type { SkillUseFileSystem } from './file-system.js';

/**
 * Production read seam for the `skill-use` topic: the only file in the topic
 * that reads `node:fs`.
 *
 * @remarks
 * Lines are streamed by the `arc-metrics` adapter, which reads the same
 * vendor records and splits on the newline alone (`node:readline` also splits
 * on two characters JSON leaves unescaped, and so tears the entries that hold
 * them). A directory or file that is not there answers `undefined`, per the
 * seam's contract; any other failure propagates.
 */
export const nodeSkillUseFileSystem: SkillUseFileSystem = {
  listDirectories: (directory) => namesIn(directory, (entry) => entry.isDirectory()),
  listFiles: (directory) => namesIn(directory, (entry) => entry.isFile()),
  readLines: (absolutePath) => nodeArcMetricsFileSystem.readLines(absolutePath),
  readText: (absolutePath) => readFile(absolutePath, 'utf8').catch(undefinedWhenAbsent),
};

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
