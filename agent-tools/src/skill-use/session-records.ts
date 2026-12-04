/**
 * Where the vendor keeps a repository's session records.
 *
 * @remarks
 * A project folder per working directory, named for it: a session's record
 * is `<project folder>/<session id>.jsonl`, and its sub-agents' records are
 * `<project folder>/<session id>/subagents/*.jsonl`. Listing only: which
 * sessions are the repository's is settled in `records-scan.ts`.
 *
 * @packageDocumentation
 */

import { compareText } from './compare-text.js';
import type { SkillUseFileSystem } from './file-system.js';

const RECORD_SUFFIX = '.jsonl';
const SUBAGENTS_DIRECTORY = 'subagents';

/** One session's records in a project folder. */
export interface SessionRecords {
  readonly sessionId: string;
  /** The session's own record, when the folder holds one. */
  readonly main: string | undefined;
  /** Its sub-agents' records, in name order. */
  readonly subagents: readonly string[];
}

/**
 * The project folders that may be the repository's.
 *
 * @param fs - The read seam.
 * @param projectsDir - Absolute path of the vendor's session-records directory.
 * @param projectKey - The name of the project folder for the primary checkout.
 * @returns Their names in name order; `undefined` when the records directory is absent.
 */
export async function projectFolders(
  fs: SkillUseFileSystem,
  projectsDir: string,
  projectKey: string,
): Promise<readonly string[] | undefined> {
  const names = await fs.listDirectories(projectsDir);
  return names
    ?.filter((name) => name === projectKey || name.startsWith(`${projectKey}-`))
    .sort(compareText);
}

/**
 * A project folder's sessions.
 *
 * @param fs - The read seam.
 * @param folder - Absolute path of the project folder.
 * @returns Each session that has a record, in name order, with its own
 *   record and its sub-agents' records.
 */
export async function sessionsOf(
  fs: SkillUseFileSystem,
  folder: string,
): Promise<readonly SessionRecords[]> {
  const mains = new Map(
    recordNames(await fs.listFiles(folder)).map((name) => [
      name.slice(0, -RECORD_SUFFIX.length),
      `${folder}/${name}`,
    ]),
  );
  const sessionFolders = (await fs.listDirectories(folder)) ?? [];
  const sessions: SessionRecords[] = [];
  for (const sessionId of [...new Set([...mains.keys(), ...sessionFolders])].sort(compareText)) {
    const directory = `${folder}/${sessionId}/${SUBAGENTS_DIRECTORY}`;
    const subagents = sessionFolders.includes(sessionId)
      ? recordNames(await fs.listFiles(directory)).map((name) => `${directory}/${name}`)
      : [];
    sessions.push({ sessionId, main: mains.get(sessionId), subagents });
  }
  return sessions.filter((session) => session.main !== undefined || session.subagents.length > 0);
}

function recordNames(files: readonly string[] | undefined): readonly string[] {
  return (files ?? []).filter((name) => name.endsWith(RECORD_SUFFIX)).sort(compareText);
}
