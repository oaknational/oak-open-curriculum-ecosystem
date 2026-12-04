/**
 * Where the vendor keeps a repository's session records.
 *
 * @remarks
 * A project folder per working directory, named for it: a session's record
 * is `<project folder>/<session id>.jsonl`, and its sub-agents' records are
 * `<project folder>/<session id>/subagents/*.jsonl`. A compaction helper's
 * record among those (`agent-acompact-*`) is the vendor summarising the
 * session, not a sub-agent the session ran, and is left out. Listing only: which
 * sessions are the repository's is settled in `records-scan.ts`.
 *
 * @packageDocumentation
 */

import { shouldSkipCompactAgent } from '../core/session-tools.js';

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
 * The name of the vendor's project folder for a working directory: the
 * directory's path with every character that is not a letter or a digit
 * replaced by a hyphen.
 *
 * @param directory - Absolute path of a working directory.
 * @returns The project folder's name.
 */
function projectKeyOf(directory: string): string {
  return directory.replaceAll(/[^A-Za-z0-9]/gu, '-');
}

/**
 * The project folders that may be the repository's: for each checkout, the
 * folder named for it and every folder named for a directory below it.
 *
 * @param fs - The read seam.
 * @param projectsDir - Absolute path of the vendor's session-records directory.
 * @param roots - Absolute path of every checkout of the repository.
 * @returns Their names in name order; `undefined` when the records directory is absent.
 */
export async function projectFolders(
  fs: SkillUseFileSystem,
  projectsDir: string,
  roots: readonly string[],
): Promise<readonly string[] | undefined> {
  const keys = roots.map(projectKeyOf);
  const names = await fs.listDirectories(projectsDir);
  return names
    ?.filter((name) => keys.some((key) => name === key || name.startsWith(`${key}-`)))
    .sort(compareText);
}

/**
 * A project folder's sessions.
 *
 * @param fs - The read seam.
 * @param folder - Absolute path of the project folder.
 * @returns Each session that has a record, in name order, with its own
 *   record and its sub-agents' records, compaction helpers' left out.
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
      ? recordNames(await fs.listFiles(directory))
          .filter((name) => !shouldSkipCompactAgent(name.slice(0, -RECORD_SUFFIX.length)))
          .map((name) => `${directory}/${name}`)
      : [];
    sessions.push({ sessionId, main: mains.get(sessionId), subagents });
  }
  return sessions.filter((session) => session.main !== undefined || session.subagents.length > 0);
}

function recordNames(files: readonly string[] | undefined): readonly string[] {
  return (files ?? []).filter((name) => name.endsWith(RECORD_SUFFIX)).sort(compareText);
}
