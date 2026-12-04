/**
 * A Codex session record's line: its shape, the thread a record belongs to,
 * a prompt the owner typed, and a compaction.
 *
 * @remarks
 * Codex keeps one record (a rollout) per thread: a session's own thread, and
 * one for each sub-agent it ran. Every line is one JSON object with a time, a
 * type and a payload, and the first is the thread's `session_meta`. This
 * module validates only the fields the scan reads: a closed schema over an
 * open record, so a line kind the scan does not know is passed over.
 *
 * The thread's meta says what the record is:
 *
 * - a `source` that is text (`cli`, `vscode`, `exec`, `mcp`) is a session's
 *   own thread; a `source` that is an object is a thread an agent spawned;
 * - a thread whose `thread_source` is `guardian_review` is the platform's own
 *   reviewer of the agent's actions, not a sub-agent the session ran, and is
 *   left out, as Claude Code's compaction helper is;
 * - `session_id` is the id of the session a thread belongs to (its root
 *   thread's id), so a sub-agent's uses are its parent session's. An older
 *   Codex wrote a sub-agent's `session_id` as its own id, or wrote none, and
 *   named the thread that spawned it as `parent_thread_id`, in its `source`
 *   or beside its id: that parent's id is then the session's. A meta that
 *   names neither is its own session.
 *
 * A prompt is the owner's only where the record says a person typed it: the
 * completed `UserMessage` item of a thread started at the terminal or in the
 * editor (`cli`, `vscode`). A thread started by `exec` or over `mcp` is
 * driven by a program, and the record does not say who wrote its prompts, so
 * none of them is read as the owner's.
 *
 * @packageDocumentation
 */

import { z } from 'zod';

import { parseJsonLine } from '../core/parse-json-line.js';

const lineSchema = z.object({
  timestamp: z.string(),
  type: z.string(),
  payload: z.unknown().optional(),
});

/** One line of a Codex record, narrowed to what the scan reads. */
export interface CodexLine {
  /** The time the line was written. */
  readonly at: string;
  readonly type: string;
  readonly payload: unknown;
}

/** What a line of a record's file is: a record line, an empty line, or text that is no record line. */
export type CodexLineReading =
  | { readonly kind: 'line'; readonly line: CodexLine }
  | { readonly kind: 'blank' }
  | { readonly kind: 'not-read' };

/**
 * Read one line of a Codex record's file.
 *
 * @param text - One line, without its terminator.
 * @returns The line; `blank` for an empty one; `not-read` for text that is
 *   not JSON or is JSON of another shape.
 */
export function readCodexLine(text: string): CodexLineReading {
  const trimmed = text.trim();
  if (trimmed.length === 0) {
    return { kind: 'blank' };
  }
  const parsed = lineSchema.safeParse(parseJsonLine(trimmed));
  return parsed.success
    ? {
        kind: 'line',
        line: { at: parsed.data.timestamp, type: parsed.data.type, payload: parsed.data.payload },
      }
    : { kind: 'not-read' };
}

const metaSchema = z.object({
  id: z.string(),
  session_id: z.string().optional(),
  cwd: z.string().optional(),
  source: z.unknown().optional(),
  thread_source: z.string().optional(),
  parent_thread_id: z.string().optional(),
});

/** The source of a thread an agent spawned, as far as it names the thread that spawned it. */
const spawnedSourceSchema = z.object({
  subagent: z.object({ thread_spawn: z.object({ parent_thread_id: z.string() }) }),
});

/** What a record is: a session's own thread, a sub-agent's, or the platform's reviewer's. */
type ThreadKind = 'main' | 'subagent' | 'helper';

/** The thread a Codex record belongs to. */
export interface CodexThread {
  /** The id of the session the thread belongs to. */
  readonly sessionId: string;
  /** The working directory the thread was started in; compared and never returned. */
  readonly cwd: string | undefined;
  readonly kind: ThreadKind;
  /** Whether a person typed the thread's prompts: it was started at the terminal or in the editor. */
  readonly ownerTyped: boolean;
}

/** The sources of a thread a person types into. */
const TYPED_SOURCES: ReadonlySet<string> = new Set(['cli', 'vscode']);
const REVIEWER_THREAD = 'guardian_review';
const USER_THREAD = 'user';

/**
 * The thread a record's opening line describes.
 *
 * @param line - A record line.
 * @returns The thread, or `undefined` when the line is no `session_meta`.
 */
export function threadOf(line: CodexLine): CodexThread | undefined {
  if (line.type !== 'session_meta') {
    return undefined;
  }
  const meta = metaSchema.safeParse(line.payload).data;
  if (meta === undefined) {
    return undefined;
  }
  const kind = kindOf(meta.source, meta.thread_source);
  return {
    sessionId: sessionIdOf(meta),
    cwd: meta.cwd,
    kind,
    ownerTyped:
      kind === 'main' &&
      typeof meta.source === 'string' &&
      TYPED_SOURCES.has(meta.source) &&
      (meta.thread_source ?? USER_THREAD) === USER_THREAD,
  };
}

/** The session a meta belongs to: the one it names, else its parent thread's, else its own. */
function sessionIdOf(meta: z.infer<typeof metaSchema>): string {
  if (meta.session_id !== undefined && meta.session_id !== meta.id) {
    return meta.session_id;
  }
  const inSource = spawnedSourceSchema.safeParse(meta.source).data;
  return inSource?.subagent.thread_spawn.parent_thread_id ?? meta.parent_thread_id ?? meta.id;
}

function kindOf(source: unknown, threadSource: string | undefined): ThreadKind {
  if (threadSource === REVIEWER_THREAD) {
    return 'helper';
  }
  return typeof source === 'string' || source === undefined ? 'main' : 'subagent';
}

const userMessageSchema = z.object({
  type: z.literal('item_completed'),
  item: z.object({
    type: z.literal('UserMessage'),
    id: z.string().optional(),
    content: z.array(z.unknown()),
  }),
});

const textPartSchema = z.object({ type: z.literal('text'), text: z.string() });

/** A message a thread was sent as its user's. */
export interface CodexUserMessage {
  /** The item's id, which the names of one message share. */
  readonly id: string | undefined;
  /** The message's text parts, a line each; empty for a message of images alone. */
  readonly text: string;
}

/**
 * The user's message a line completes.
 *
 * @param line - A record line.
 * @returns The message of a completed `UserMessage` item; otherwise
 *   `undefined`. Whether it is the owner's is the thread's to say.
 */
export function userMessageOf(line: CodexLine): CodexUserMessage | undefined {
  if (line.type !== 'event_msg') {
    return undefined;
  }
  const item = userMessageSchema.safeParse(line.payload).data?.item;
  if (item === undefined) {
    return undefined;
  }
  const texts: string[] = [];
  for (const part of item.content) {
    const parsed = textPartSchema.safeParse(part);
    if (parsed.success) {
      texts.push(parsed.data.text);
    }
  }
  return { id: item.id, text: texts.join('\n') };
}

/** A Codex id: a UUID of version 7, whose third group opens with that version. */
const SESSION_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[0-9a-f]{4}-[0-9a-f]{4}([0-9a-f]{8})$/u;

/**
 * The key a log names a Codex session by.
 *
 * @remarks
 * A Codex id opens with the time it was made, so the opening characters of
 * two sessions started close together are the same. Its closing characters
 * are random, and the key is the last eight of them. The id is a UUID of
 * version 7, which tells it from a Claude Code session's id: a report asked
 * for one of those must not widen to a Codex session.
 *
 * @param sessionId - A session's id.
 * @returns The last eight hexadecimal characters of an id of the platform's
 *   shape; otherwise `undefined`.
 */
export function codexSessionKeyOf(sessionId: string): string | undefined {
  return SESSION_ID.exec(sessionId)?.[1];
}

/**
 * Whether a line marks a compaction: after it the agent holds a summary of
 * the thread so far, and no longer the text it had read. The record's
 * replacement history carries no skill text back.
 *
 * @param line - A record line.
 * @returns `true` for the `compacted` line Codex writes at a compaction.
 */
export function isCodexCompaction(line: CodexLine): boolean {
  return line.type === 'compacted';
}
