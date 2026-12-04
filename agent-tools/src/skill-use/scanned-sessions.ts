/**
 * The sessions a harvest read whole, and what that says about a log's line.
 *
 * @packageDocumentation
 */

import { platformOf, type Platform, type UseLine } from './log-line.js';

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
export function isRescanned(line: UseLine, scanned: ScannedSessions): boolean {
  const onPlatform = scanned[platformOf(line)];
  return (line.by === 'subagent' ? onPlatform.subagent : onPlatform.main).has(line.session);
}

/**
 * Whether a line's session was read whole.
 *
 * @param line - A line read from a log, or found by the run.
 * @param scanned - The sessions the run scanned.
 * @returns `true` when a record of the session is among those scanned: a
 *   session read in part has none.
 */
export function isReadWhole(line: UseLine, scanned: ScannedSessions): boolean {
  const onPlatform = scanned[platformOf(line)];
  return onPlatform.main.has(line.session) || onPlatform.subagent.has(line.session);
}
