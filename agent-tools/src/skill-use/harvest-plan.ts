/**
 * What a harvest would write, decided before anything is written.
 *
 * @remarks
 * Every current skill's log is merged with what the scan found, and every
 * log that is no current skill's is pruned of the lines the run rebuilds
 * where the skill is now; see `log-merge.ts`. Reads only.
 *
 * @packageDocumentation
 */

import type { SkillUseFileSystem } from './file-system.js';
import type { UseLine } from './log-line.js';
import { mergeLog, pruneLog, savedLinesOf, type LogMerge } from './log-merge.js';
import type { RecordsScan } from './records-scan.js';
import { findStrayLogs, logPathOfUse } from './skill-estate.js';
import type { SkillRef } from './skill-population.js';

/** One skill's log, merged and not yet written. */
export interface PlannedLog {
  readonly skill: string;
  readonly relativePath: string;
  readonly fresh: readonly UseLine[];
  readonly merge: LogMerge;
}

/** A log to write: its repository-relative path and its whole new text. */
export interface LogChange {
  readonly relativePath: string;
  readonly text: string;
}

/** The logs that are no current skill's, pruned and not yet written. */
export interface PrunedLogs {
  readonly changes: readonly LogChange[];
  /** Lines taken out, across those logs. */
  readonly removed: number;
}

/**
 * Merge what the scan found into every current skill's log.
 *
 * @param repoRoot - Absolute path of the primary checkout.
 * @param skills - The current skills, in name order.
 * @param scan - What the records say.
 * @param fs - The read seam.
 * @returns Each skill's log, merged, in the skills' order. A line that a log
 *   with no skill now still holds, for a session the scan did not read
 *   whole, is added to no log: it is saved already.
 */
export async function planLogs(
  repoRoot: string,
  skills: readonly SkillRef[],
  scan: RecordsScan,
  fs: SkillUseFileSystem,
): Promise<readonly PlannedLog[]> {
  const planned: PlannedLog[] = [];
  const strays = await findStrayLogs(repoRoot, skills, fs);
  const savedElsewhere = new Set(
    strays.flatMap((stray) => [...savedLinesOf(stray.text, scan.scanned)]),
  );
  for (const skill of skills) {
    const relativePath = logPathOfUse(skill.relativeDir);
    const fresh = scan.lines.filter((line) => line.skill === skill.id);
    const existing = (await fs.readText(`${repoRoot}/${relativePath}`)) ?? '';
    const merge = mergeLog({ existing, scanned: scan.scanned, fresh, savedElsewhere });
    planned.push({ skill: skill.id, relativePath, fresh, merge });
  }
  return planned;
}

/**
 * Take out of every log that is no current skill's the lines this run
 * rebuilds in a current skill's log.
 *
 * @param repoRoot - Absolute path of the primary checkout.
 * @param skills - The current skills.
 * @param scan - What the records say.
 * @param fs - The read seam.
 * @returns The logs that change, and how many lines go.
 */
export async function pruneStrayLogs(
  repoRoot: string,
  skills: readonly SkillRef[],
  scan: RecordsScan,
  fs: SkillUseFileSystem,
): Promise<PrunedLogs> {
  const currentSkills = new Set(skills.map((skill) => skill.id));
  const changes: LogChange[] = [];
  let removed = 0;
  for (const stray of await findStrayLogs(repoRoot, skills, fs)) {
    const pruned = pruneLog({ existing: stray.text, scanned: scan.scanned, currentSkills });
    removed += pruned.removed;
    if (pruned.changed) {
      changes.push({ relativePath: logPathOfUse(stray.relativeDir), text: pruned.text });
    }
  }
  return { changes, removed };
}
