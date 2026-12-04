/**
 * How one skill's log takes a harvest.
 *
 * @remarks
 * A harvest replaces what it scanned and keeps the rest. For one skill's log:
 *
 * - every line of a session scanned in this run is replaced by the lines the
 *   scan now yields for that session (its owner and agent lines when its
 *   main record was scanned, its sub-agent lines when its sub-agents'
 *   records were). A line's derived keys are facts about a
 *   window that may still be open when a harvest runs, so a later harvest
 *   must be able to correct them, and an append-only log could not;
 * - every line of a session not scanned (its record is gone, lies outside
 *   the folders read, or was read only in part) is kept exactly as it
 *   stands, whatever the run found for the same record: a part read can
 *   derive a value wrongly, so of such a session's lines the run adds only
 *   those no log holds yet;
 * - a line this version cannot read, or does not recognise, is kept exactly
 *   as it stands, first in the file, and counted. Nothing unread is dropped.
 *
 * The lines read are ordered by time, then session, platform, user and way
 * of use. The
 * outcome says whether the text changed, so the caller writes only then: a
 * second harvest straight after the first changes nothing.
 *
 * Pure: text and lines in, text and counts out.
 *
 * @packageDocumentation
 */

import { compareText } from './compare-text.js';
import {
  identityOf,
  platformOf,
  readLogLine,
  writeLogLine,
  type Platform,
  type UseLine,
} from './log-line.js';

/**
 * The sessions a run scanned, as a log names them, by which of their records
 * it scanned. A session's `owner` and `agent` lines come from its main
 * record and its `subagent` lines from its sub-agents' records, so each kind
 * is replaced only when the records it comes from were read. They are kept
 * platform by platform: a session key is the start of an id, two platforms'
 * ids are unrelated, and one platform's scan must not replace the other's
 * lines.
 */
export type ScannedSessions = Readonly<Record<Platform, ScannedOnPlatform>>;

/** One platform's sessions scanned, by the keys a log names them by. */
interface ScannedOnPlatform {
  /** The sessions whose main record was scanned. */
  readonly main: ReadonlySet<string>;
  /** The sessions with a sub-agent record scanned. */
  readonly subagent: ReadonlySet<string>;
}

/**
 * Whether a run's scan stands in for a line already in a log.
 *
 * @param line - A line read from a log.
 * @param scanned - The sessions the run scanned.
 * @returns `true` when the records the line came from were scanned.
 */
function isRescanned(line: UseLine, scanned: ScannedSessions): boolean {
  const onPlatform = scanned[platformOf(line)];
  return (line.by === 'subagent' ? onPlatform.subagent : onPlatform.main).has(line.session);
}

/** What a merge is given. */
export interface MergeInput {
  /** The log file's text as it stands; empty when there is no file. */
  readonly existing: string;
  readonly scanned: ScannedSessions;
  /** The lines this run's scan yields for the skill, each record once, in any order. */
  readonly fresh: readonly UseLine[];
  /** The records another log holds that the run does not stand in for ({@link savedLinesOf}); none when omitted. */
  readonly savedElsewhere?: ReadonlySet<string>;
}

/** What a merge did. */
export interface LogMerge {
  /** The log file's text after the merge. */
  readonly text: string;
  /** Whether that text differs from the text as it stood. */
  readonly changed: boolean;
  /** Fresh lines whose record no log held before. */
  readonly added: number;
  /** Fresh lines whose record was in the log and whose text differs. */
  readonly corrected: number;
  /** Records of a scanned session that the scan no longer yields. */
  readonly removed: number;
  /** Lines kept that this version cannot read or does not recognise. */
  readonly keptUnread: number;
}

/** A line with the text it is written as. */
interface Written {
  readonly line: UseLine;
  readonly text: string;
}

/** The log as it stood, read. */
interface ExistingLog {
  /** Lines not read, in file order. */
  readonly unread: readonly string[];
  /** Lines the run does not stand in for. */
  readonly kept: readonly Written[];
  /** The text of each record the run stands in for, by identity. */
  readonly replaced: ReadonlyMap<string, string>;
}

/**
 * Merge a run's lines for one skill into that skill's log.
 *
 * @param input - The log as it stands, the sessions scanned and the fresh lines.
 * @returns The log's text after the merge, and what changed. No record is
 *   written twice: a fresh line of a record a kept line holds is left out.
 */
export function mergeLog(input: MergeInput): LogMerge {
  const existing = readExisting(input.existing, (line) => isRescanned(line, input.scanned));
  const saved = new Set([
    ...existing.kept.map((written) => identityOf(written.line)),
    ...(input.savedElsewhere ?? []),
  ]);
  const fresh = new Map(
    input.fresh
      .filter((line) => !saved.has(identityOf(line)))
      .map((line) => [identityOf(line), { line, text: writeLogLine(line) }]),
  );
  const lines = [...existing.kept, ...fresh.values()].sort(inLogOrder);
  const text = textOf(existing.unread, lines);
  const corrected = [...fresh].filter(([identity, written]) =>
    differsFrom(existing.replaced.get(identity), written.text),
  ).length;
  return {
    text,
    changed: text !== input.existing,
    added: [...fresh.keys()].filter((identity) => !existing.replaced.has(identity)).length,
    corrected,
    removed: [...existing.replaced.keys()].filter((identity) => !fresh.has(identity)).length,
    keptUnread: existing.unread.length,
  };
}

/**
 * The records a log holds that a run does not stand in for.
 *
 * @param existing - A log's text.
 * @param scanned - The sessions the run scanned.
 * @returns The identity of each line read whose session was not scanned.
 */
export function savedLinesOf(existing: string, scanned: ScannedSessions): ReadonlySet<string> {
  const { kept } = readExisting(existing, (line) => isRescanned(line, scanned));
  return new Set(kept.map((written) => identityOf(written.line)));
}

/** What a pruning is given. */
export interface PruneInput {
  /** The text of a log that is no current skill's. */
  readonly existing: string;
  readonly scanned: ScannedSessions;
  /** The leaf ids of the current skills. */
  readonly currentSkills: ReadonlySet<string>;
}

/** What a pruning did. */
export interface LogPrune {
  /** The log's text after the pruning: the text as it stood when nothing is removed. */
  readonly text: string;
  readonly changed: boolean;
  readonly removed: number;
}

/**
 * Take out of a log that is no current skill's the lines a run rebuilds
 * elsewhere.
 *
 * @remarks
 * A moved skill leaves its log behind, and a harvest writes the lines of the
 * sessions it scanned into the skill's log where the skill is now. The same
 * lines left in the old log would be the same use recorded twice. A line
 * naming a skill that does not exist now is rebuilt nowhere, so it stays.
 *
 * @param input - The log, the sessions scanned and the current skills.
 * @returns The log's text without those lines, and how many went.
 */
export function pruneLog(input: PruneInput): LogPrune {
  const existing = readExisting(
    input.existing,
    (line) => input.currentSkills.has(line.skill) && isRescanned(line, input.scanned),
  );
  const removed = existing.replaced.size;
  if (removed === 0) {
    return { text: input.existing, changed: false, removed };
  }
  return {
    text: textOf(existing.unread, [...existing.kept].sort(inLogOrder)),
    changed: true,
    removed,
  };
}

function textOf(unread: readonly string[], lines: readonly Written[]): string {
  return [...unread, ...lines.map((written) => written.text)].map((line) => `${line}\n`).join('');
}

function differsFrom(before: string | undefined, now: string): boolean {
  return before !== undefined && before !== now;
}

function readExisting(text: string, standsIn: (line: UseLine) => boolean): ExistingLog {
  const unread: string[] = [];
  const kept: Written[] = [];
  const replaced = new Map<string, string>();
  for (const raw of text.split('\n')) {
    if (raw.trim().length === 0) {
      continue;
    }
    const reading = readLogLine(raw);
    if (reading.kind !== 'recognised') {
      unread.push(raw);
    } else if (standsIn(reading.line)) {
      replaced.set(identityOf(reading.line), raw);
    } else {
      kept.push({ line: reading.line, text: raw });
    }
  }
  return { unread, kept, replaced };
}

/** Time, then session, then platform, then user, then way of use. */
function inLogOrder(left: Written, right: Written): number {
  return (
    compareText(left.line.at, right.line.at) ||
    compareText(left.line.session, right.line.session) ||
    compareText(platformOf(left.line), platformOf(right.line)) ||
    compareText(left.line.by, right.line.by) ||
    compareText(left.line.how, right.line.how)
  );
}
