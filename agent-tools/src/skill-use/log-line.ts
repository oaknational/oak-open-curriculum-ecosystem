/**
 * The use-log line: one JSON object per line of a skill's `logs/use.jsonl`.
 *
 * @remarks
 * A line records one use of one skill, as a session record shows it: who used
 * it, how, and when, and on which platform. The keys after `skill` are derived from the rest of the
 * session and are written only where they apply:
 *
 * - `when` — on an owner ask: whether it opened the session (`first`), was
 *   the first ask after a compaction (`after-compaction`), or came `later`;
 * - `prompted` — on an agent's call: whether the owner had named the skill in
 *   the turn the call was made in;
 * - `text_read` — on an owner ask and an agent's call: whether the main agent
 *   read the skill's text, or was handed it by the platform, in that stretch of the session, from the compaction
 *   before it (or the session's start) to the next compaction (or the
 *   session's end), before the ask or after it;
 * - `authoring` — on a read and a shell line: whether the session also edited
 *   a file of that skill, which marks the read as work on the skill and not
 *   use of it.
 *
 * A line's identity is its time, session, platform, user, way of use and
 * skill: two platforms' session ids are unrelated, so the same key on both
 * is two sessions. The
 * derived keys are no part of it: they can change while a session is open,
 * and a later harvest corrects them.
 *
 * @packageDocumentation
 */

import { z } from 'zod';

import { parseJsonLine } from '../core/parse-json-line.js';

const useLineSchema = z.object({
  /** The time of the session-record entry the use was read from. */
  at: z.iso.datetime(),
  /** The session's key, eight hexadecimal characters of its id: the first eight of a Claude Code id, the last eight of a Codex id. A sub-agent's use carries its parent session's. */
  session: z.string().regex(/^[0-9a-f]{8}$/u),
  /**
   * The platform whose session record the use was read from. A line written
   * before the tool read a second platform carries none, and is Claude Code's.
   */
  platform: z.enum(['claude', 'codex']).optional(),
  by: z.enum(['owner', 'agent', 'subagent']),
  how: z.enum(['command', 'mention', 'call', 'read', 'shell']),
  /** The skill's leaf id. */
  skill: z.string(),
  when: z.enum(['first', 'after-compaction', 'later']).optional(),
  prompted: z.boolean().optional(),
  text_read: z.boolean().optional(),
  authoring: z.boolean().optional(),
});

/** One line of a skill's use log. */
export type UseLine = Readonly<z.infer<typeof useLineSchema>>;

/** A platform whose session records the tool reads. */
export type Platform = NonNullable<UseLine['platform']>;

/**
 * The platform a line's use happened on.
 *
 * @param line - A log line.
 * @returns The platform the line names; Claude Code for a line that names
 *   none, which was written when the tool read no other platform.
 */
export function platformOf(line: UseLine): Platform {
  return line.platform ?? 'claude';
}

/** How the skill was used. */
export type UseHow = UseLine['how'];

/** Where in the session an owner ask fell. */
export type OwnerWhen = NonNullable<UseLine['when']>;

/**
 * What a line of a log file is: a line this version reads, a JSON record it
 * does not recognise (another version's line, say), or text it cannot read.
 */
export type LogLineReading =
  | { readonly kind: 'recognised'; readonly line: UseLine }
  | { readonly kind: 'unrecognised' }
  | { readonly kind: 'unreadable' };

/** The number of leading characters of a session id that a log line keeps: the key a session is known by. */
export const SESSION_LENGTH = 8;

/**
 * The key a log knows a session by.
 *
 * @param sessionId - A session's id, as the vendor names its record.
 * @returns Its first eight characters when they are hexadecimal, as a
 *   session id's are; otherwise `undefined`.
 */
export function sessionKeyOf(sessionId: string): string | undefined {
  const key = sessionId.slice(0, SESSION_LENGTH);
  return /^[0-9a-f]{8}$/u.test(key) ? key : undefined;
}

/**
 * Whether text is a time as a log line holds one: an ISO 8601 date and time
 * in UTC.
 *
 * @param text - Any text.
 * @returns `true` for such a time.
 */
export function isLogTime(text: string): boolean {
  return useLineSchema.shape.at.safeParse(text).success;
}

/**
 * The text of a log line: its keys in the log order, the keys that do not
 * apply left out, with no line terminator.
 *
 * @param line - The line to write.
 * @returns Its JSON text.
 */
export function writeLogLine(line: UseLine): string {
  return JSON.stringify({
    at: line.at,
    session: line.session,
    platform: line.platform,
    by: line.by,
    how: line.how,
    skill: line.skill,
    when: line.when,
    prompted: line.prompted,
    text_read: line.text_read,
    authoring: line.authoring,
  });
}

/**
 * Read one line of a log file.
 *
 * @param text - One line, without its terminator.
 * @returns The line when it is one this version writes; `unrecognised` for
 *   any other JSON record; `unreadable` for text that is not a JSON record.
 */
export function readLogLine(text: string): LogLineReading {
  const parsed = parseJsonLine(text);
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    return { kind: 'unreadable' };
  }
  const line = useLineSchema.safeParse(parsed);
  return line.success ? { kind: 'recognised', line: line.data } : { kind: 'unrecognised' };
}

/**
 * What makes two lines the same record: time, session, platform, user, way
 * of use and skill.
 *
 * @param line - A log line.
 * @returns A key equal for two lines exactly when they are the same record.
 */
export function identityOf(line: UseLine): string {
  return JSON.stringify([line.at, line.session, platformOf(line), line.by, line.how, line.skill]);
}

/**
 * Mark each read and shell line by whether the session edited its skill.
 *
 * @param lines - A session's lines.
 * @param authored - The skills the session edited a file of.
 * @returns The lines, each read and shell line carrying `authoring`; asks and
 *   calls unchanged.
 */
export function withAuthoring(
  lines: readonly UseLine[],
  authored: ReadonlySet<string>,
): readonly UseLine[] {
  return lines.map((line) =>
    line.how === 'read' || line.how === 'shell'
      ? { ...line, authoring: authored.has(line.skill) }
      : line,
  );
}
