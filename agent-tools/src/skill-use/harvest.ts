/**
 * `skill-use harvest`: session records in, use logs out.
 *
 * @remarks
 * A harvest scans every Claude Code and Codex session record of the
 * repository, and for each current skill merges what it found into that
 * skill's log in the primary checkout
 * (`.agent/skills/<relativeDir>/logs/use.jsonl`). The lines of the sessions
 * scanned are replaced and every other line is kept; see `log-merge.ts`.
 *
 * It is all or nothing up to the first write. Everything is read and every
 * log's new text is decided first; then git is asked about every log that
 * would change; only then is anything written. A failed read, an estate that
 * cannot be read, a run that found no session or no use at all, and a log git
 * does not ignore each end the run with nothing written. A run that found
 * nothing is a failure and says so: an empty result must not read as success.
 *
 * Every current skill's log is merged, whether or not the run found a line
 * for it, so a line that a scanned session no longer yields does not outlive
 * the scan in a quiet skill's log. A log is kept by the skill's leaf id, so a
 * skill that moved has its lines rebuilt where it is now; the run therefore
 * also takes those lines out of every log that is no current skill's (the
 * log the move left behind), by the same check and the same write, so no use
 * is recorded twice. Lines of sessions not scanned stay where they are.
 * Failures are text that names repository-relative paths and error codes
 * only: session records lie under the home directory, whose path names the
 * account. A log the run leaves unchanged is still held private to the
 * invoking user, so a log whose mode was widened is tightened by the next run.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';

import type { SkillUseFileSystem } from './file-system.js';
import type { HarvestSummary } from './harvest-summary.js';
import {
  planLogs,
  pruneStrayLogs,
  type LogChange,
  type PlannedLog,
  type PrunedLogs,
} from './harvest-plan.js';
import type { LogMerge } from './log-merge.js';
import type { LogSink } from './log-sink.js';
import { scanRecords, type RecordsScan } from './records-scan.js';
import { countUse } from './use-counts.js';
import { readSkillEstate } from './skill-estate.js';
import { skillPopulation } from './skill-population.js';

/** What a harvest is asked to do. */
export interface HarvestRequest {
  /** Absolute path of the repository's primary checkout. */
  readonly repoRoot: string;
  /** Absolute path of Claude Code's session-records directory. */
  readonly projectsDir: string;
  /** Absolute path of the Codex home, which holds `sessions/`; `undefined` when none can be named. */
  readonly codexDir: string | undefined;
  /** Absolute path of every checkout of the repository, the primary one among them. */
  readonly roots: readonly string[];
  /** Whether to stop before writing. */
  readonly dryRun: boolean;
}

/** The seams a harvest reads and writes through. */
export interface HarvestSeams {
  readonly fs: SkillUseFileSystem;
  readonly sink: LogSink;
}

/**
 * Run a harvest.
 *
 * @param request - The checkout, the records and whether to stop before writing.
 * @param seams - The read and write seams.
 * @returns What the run read and did, or why it ended without finishing. A
 *   failed read rejects, and nothing has been written when it does.
 */
export async function harvest(
  request: HarvestRequest,
  seams: HarvestSeams,
): Promise<Result<HarvestSummary, string>> {
  const estate = await readSkillEstate(request.repoRoot, seams.fs);
  if (!estate.ok) {
    return err(`${estate.error}; nothing was written`);
  }
  const scan = await scanRecords({
    projectsDir: request.projectsDir,
    codexDir: request.codexDir,
    roots: request.roots,
    population: skillPopulation(estate.value.prefix, estate.value.skills),
    fs: seams.fs,
  });
  if (scan === undefined) {
    return err(
      "no session-records directory exists (Claude Code keeps its own under the home directory, and --projects-dir names another; Codex keeps its records in its home's sessions folder, and --codex-dir names another home); nothing was written",
    );
  }
  const empty = emptinessOf(scan);
  if (empty !== undefined) {
    return err(`${empty}; nothing was written`);
  }
  const planned = await planLogs(request.repoRoot, estate.value.skills, scan, seams.fs);
  const pruned = await pruneStrayLogs(request.repoRoot, estate.value.skills, scan, seams.fs);
  const changed: readonly LogChange[] = [
    ...planned
      .filter((log) => log.merge.changed)
      .map((log) => ({ relativePath: log.relativePath, text: log.merge.text })),
    ...pruned.changes,
  ];
  const refusal = refusalOf(request.repoRoot, changed, seams.sink);
  if (refusal !== undefined) {
    return err(refusal);
  }
  if (!request.dryRun) {
    const applied = await applyChanges(
      request.repoRoot,
      changed,
      unchangedLogs(planned),
      seams.sink,
    );
    if (!applied.ok) {
      return applied;
    }
  }
  return ok(summaryOf(request.dryRun, scan, planned, pruned));
}

/** Why a scan gives a harvest nothing to do, if it does. */
function emptinessOf(scan: RecordsScan): string | undefined {
  const records = scan.sessions + scan.subagentRecords;
  if (records === 0) {
    return 'no session record of this repository was found in the session-records directories';
  }
  if (scan.lines.length > 0) {
    return undefined;
  }
  return records === 1
    ? '1 session record was scanned and no use of any skill was found'
    : `${String(records)} session records were scanned and no use of any skill was found`;
}

/** Why the logs that would change may not be written, if they may not: git must ignore every one. */
function refusalOf(
  repoRoot: string,
  changed: readonly LogChange[],
  sink: LogSink,
): string | undefined {
  for (const log of changed) {
    const check = sink.checkIgnored(repoRoot, log.relativePath);
    if (!check.ignored) {
      return `refusing to write ${log.relativePath}: ${check.reason}. A use log is machine-local and must not be tracked; nothing was written`;
    }
  }
  return undefined;
}

/** Write the logs that change, then hold the ones that keep their text private. */
async function applyChanges(
  repoRoot: string,
  changed: readonly LogChange[],
  unchanged: readonly string[],
  sink: LogSink,
): Promise<Result<void, string>> {
  const written = await writeLogs(repoRoot, changed, sink);
  return written.ok ? holdPrivate(repoRoot, unchanged, sink) : written;
}

async function writeLogs(
  repoRoot: string,
  changed: readonly LogChange[],
  sink: LogSink,
): Promise<Result<void, string>> {
  for (const [index, log] of changed.entries()) {
    const written = await sink.write(`${repoRoot}/${log.relativePath}`, log.text);
    if (!written.ok) {
      return err(
        `failed to write ${log.relativePath} (${written.error.code}); ${String(index)} of ${String(changed.length)} log files were written`,
      );
    }
  }
  return ok(undefined);
}

/** The current skills' logs that are there and keep their text: a run still holds them private. */
function unchangedLogs(planned: readonly PlannedLog[]): readonly string[] {
  return planned
    .filter((log) => !log.merge.changed && log.merge.text.length > 0)
    .map((log) => log.relativePath);
}

async function holdPrivate(
  repoRoot: string,
  relativePaths: readonly string[],
  sink: LogSink,
): Promise<Result<void, string>> {
  for (const relativePath of relativePaths) {
    const held = await sink.holdPrivate(`${repoRoot}/${relativePath}`);
    if (!held.ok) {
      return err(
        `failed to hold ${relativePath} private to the invoking user (${held.error.code})`,
      );
    }
  }
  return ok(undefined);
}

function summaryOf(
  dryRun: boolean,
  scan: RecordsScan,
  planned: readonly PlannedLog[],
  pruned: PrunedLogs,
): HarvestSummary {
  const total = (pick: (merge: LogMerge) => number): number =>
    planned.reduce((sum, log) => sum + pick(log.merge), 0);
  return {
    dryRun,
    projectFolders: scan.projectFolders,
    sessions: scan.sessions,
    sessionsWithOwnerPrompt: scan.sessionsWithOwnerPrompt,
    subagentRecords: scan.subagentRecords,
    platforms: scan.platforms,
    ownerPrompts: scan.ownerPrompts,
    ownerLines: scan.ownerLines,
    compactions: scan.compactions,
    events: scan.events,
    added: total((merge) => merge.added),
    corrected: total((merge) => merge.corrected),
    removed: total((merge) => merge.removed),
    keptUnread: total((merge) => merge.keptUnread),
    collapsed: scan.events - scan.lines.length,
    takenFromOldLogs: pruned.removed,
    logsChanged: planned.filter((log) => log.merge.changed).length + pruned.changes.length,
    skills: planned
      .filter((log) => log.fresh.length > 0 || log.merge.changed)
      .map((log) => ({
        skill: log.skill,
        found: log.fresh.length,
        added: log.merge.added,
        corrected: log.merge.corrected,
        removed: log.merge.removed,
        counts: countUse(log.fresh),
      })),
    sessionsElsewhere: scan.sessionsElsewhere,
    sessionsPassedOver: scan.sessionsPassedOver,
    helperRecords: scan.helperRecords,
    recordLinesNotRead: scan.linesNotRead,
    notSkillsNow: scan.notSkillsNow,
  };
}
