/**
 * What a harvest read and did: the summary `skill-use harvest` prints, as
 * text or as JSON.
 *
 * @remarks
 * Counts and the names of current skills only. A summary never holds a project folder's
 * name, a path under the home directory or prompt text.
 *
 * @packageDocumentation
 */

import type { Platform } from './log-line.js';
import type { PlatformCount } from './records-scan.js';
import type { UseCounts } from './use-counts.js';

/** What a harvest found and did for one skill. */
interface SkillHarvest {
  readonly skill: string;
  /** The lines the run found for the skill. */
  readonly found: number;
  readonly added: number;
  readonly corrected: number;
  readonly removed: number;
  /** The use the found lines record, as `skill-use report` counts it. */
  readonly counts: UseCounts;
}

/** What a harvest read and did. */
export interface HarvestSummary {
  readonly dryRun: boolean;
  readonly projectFolders: number;
  readonly sessions: number;
  readonly sessionsWithOwnerPrompt: number;
  readonly subagentRecords: number;
  /** The records scanned, platform by platform. */
  readonly platforms: Readonly<Record<Platform, PlatformCount>>;
  /** Entries that are a prompt the owner typed; stacked commands are one each. */
  readonly ownerPrompts: number;
  /** Lines the owner typed; stacked commands are one line. */
  readonly ownerLines: number;
  /** Compactions of the main records. */
  readonly compactions: number;
  /** Uses found, each counted, before two of one identity are made one line. */
  readonly events: number;
  readonly added: number;
  readonly corrected: number;
  readonly removed: number;
  /** Lines kept in the logs that this version cannot read or does not recognise. */
  readonly keptUnread: number;
  /** Uses found that share a time, a session, a user, a kind and a skill with one found before: one line. */
  readonly collapsed: number;
  /** Lines taken out of logs that are no current skill's, because the run rebuilt them in a current skill's log. */
  readonly takenFromOldLogs: number;
  /** Logs whose text changes: written, or on a dry run the ones that would be. */
  readonly logsChanged: number;
  /** The skills the run found a line for or changed the log of, in name order. */
  readonly skills: readonly SkillHarvest[];
  /** Sessions passed over because they were launched outside the primary checkout. */
  readonly sessionsElsewhere: number;
  /** Sessions passed over because their records name no working directory, or their name is no session id. */
  readonly sessionsPassedOver: number;
  /** Codex records left out because they are the platform's own reviewer's. */
  readonly helperRecords: number;
  /** Lines of the Codex records scanned that are no record line. */
  readonly recordLinesNotRead: number;
  /**
   * Tool calls of the Codex records scanned that are of a form the reader
   * does not read as a command or a patch. Most run no command; one that
   * did, in a form the reader does not know, is among them.
   */
  readonly toolCallsNotRead: number;
  /** Compressed Codex records left out because this runtime cannot decompress them. */
  readonly compressedRecordsNotRead: number;
  /** Codex records left out because their read failed: cut off part-way, empty, or not readable. */
  readonly recordsNotRead: number;
  /**
   * The names met that carry the prefix and are no skill now: how many
   * distinct names, and how often one was met. Never the names: a name is
   * text from a record, and a record's text is not printed.
   */
  readonly notSkillsNow: { readonly names: number; readonly occurrences: number };
}
