/**
 * Session-record entry shape and line parsing for the `skill-use` topic.
 *
 * @remarks
 * A vendor session record carries one JSON object per line, of several kinds.
 * This module validates only the fields the scan reads: a closed schema over
 * an open record, so an entry kind the scan does not know parses to the fields
 * asked for and is passed over. An unparseable line yields `undefined`: a
 * record being written ends in a partial line, which is ordinary.
 *
 * A tool call is read block by block, so a block of a shape the scan does not
 * read drops only itself and never the entry that carries it.
 *
 * @packageDocumentation
 */

import { z } from 'zod';

import { parseJsonLine } from '../core/parse-json-line.js';

const entrySchema = z.object({
  type: z.string().optional(),
  subtype: z.string().optional(),
  timestamp: z.string().optional(),
  /** The working directory the session was in when the entry was written. */
  cwd: z.string().optional(),
  isMeta: z.boolean().optional(),
  isCompactSummary: z.boolean().optional(),
  isSidechain: z.boolean().optional(),
  /** Shared by the entries one typed line produced: a line of stacked commands is one entry per command. */
  promptId: z.string().optional(),
  /** Who the record says sent a prompt: `human`, `peer`, `task-notification`, and others. */
  origin: z.object({ kind: z.string().optional() }).optional(),
  message: z.object({ content: z.unknown().optional() }).optional(),
  /** On an attachment entry: what is attached. A `queued_command` is a message a running turn absorbed. */
  attachment: z
    .object({
      type: z.string().optional(),
      /** How a queued command was entered: `prompt`, `task-notification`, and others. */
      commandMode: z.string().optional(),
      prompt: z.unknown().optional(),
      /** On an `invoked_skills` attachment: the loaded skills handed back after a compaction. */
      skills: z.unknown().optional(),
      origin: z.object({ kind: z.string().optional() }).optional(),
    })
    .optional(),
});

/** One session-record entry, narrowed to the fields the scan reads. */
export type Entry = z.infer<typeof entrySchema>;

/**
 * Parse one session-record line into an entry.
 *
 * @param line - One line of the record.
 * @returns The entry, or `undefined` for a blank, unparseable, or
 *   non-conforming line.
 */
export function parseEntry(line: string): Entry | undefined {
  const trimmed = line.trim();
  if (trimmed.length === 0) {
    return undefined;
  }
  const parsed = parseJsonLine(trimmed);
  if (parsed === undefined) {
    return undefined;
  }
  const result = entrySchema.safeParse(parsed);
  return result.success ? result.data : undefined;
}

/**
 * The text of a prompt the owner typed.
 *
 * @param entry - A parsed entry.
 * @returns The prompt's text when the entry is a user entry of human origin
 *   whose content is text or holds text blocks, or a prompt-mode queued
 *   command of human origin, and is neither a meta entry, a compaction
 *   summary nor a sub-agent's; otherwise `undefined`.
 */
export function ownerPromptText(entry: Entry): string | undefined {
  if (isSetAside(entry)) {
    return undefined;
  }
  if (entry.type === 'user' && entry.origin?.kind === OWNER_ORIGIN) {
    return textOf(entry.message?.content);
  }
  return queuedOwnerPrompt(entry);
}

const OWNER_ORIGIN = 'human';

/**
 * The text of a prompt the owner sent while a turn was running. The vendor
 * records it as a `queued_command` attachment and never as a user entry; it
 * is the owner's when it was entered as a prompt and is attributed to them.
 * The same reading as `arc-metrics/owner-messages.ts` makes of these
 * attachments, whose predicate is private to that module.
 */
function queuedOwnerPrompt(entry: Entry): string | undefined {
  const attachment = entry.attachment;
  if (attachment?.type !== 'queued_command' || attachment.commandMode !== 'prompt') {
    return undefined;
  }
  return attachment.origin?.kind === OWNER_ORIGIN ? textOf(attachment.prompt) : undefined;
}

const textBlockSchema = z.object({ type: z.literal('text'), text: z.string() });

/**
 * The text of a message's content: the content when it is text, and the text
 * blocks joined, a line each, when it is blocks (a prompt sent with an image
 * is one). Blocks with no text among them, a tool's results say, are no text.
 */
function textOf(content: unknown): string | undefined {
  if (typeof content === 'string') {
    return content;
  }
  if (!Array.isArray(content)) {
    return undefined;
  }
  const texts: string[] = [];
  for (const block of content) {
    const parsed = textBlockSchema.safeParse(block);
    if (parsed.success) {
      texts.push(parsed.data.text);
    }
  }
  return texts.length === 0 ? undefined : texts.join('\n');
}

/** Whether a user entry is one the owner did not type: a meta entry, a compaction summary or a sub-agent's. */
function isSetAside(entry: Entry): boolean {
  return entry.isMeta === true || entry.isCompactSummary === true || entry.isSidechain === true;
}

/**
 * Whether an entry marks a compaction: after it the agent holds a summary of
 * the session so far, and no longer the text it had read.
 *
 * @param entry - A parsed entry.
 * @returns `true` for the system entry the vendor writes at a compaction.
 */
export function isCompactionBoundary(entry: Entry): boolean {
  return entry.type === 'system' && entry.subtype === 'compact_boundary';
}

/**
 * What a tool call did, as the scan reads it: called a skill, read a file,
 * ran a shell command, or edited a file.
 */
type ToolUseKind = 'call' | 'read' | 'shell' | 'edit';

/** One tool call the scan reads. */
export interface ToolUse {
  readonly kind: ToolUseKind;
  /** The call's id, by which a call written to the record twice is counted once; absent on a block that carries none. */
  readonly id: string | undefined;
  /** The skill name called, the path read or edited, or the command run. */
  readonly text: string;
}

const toolUseBlockSchema = z.object({
  type: z.literal('tool_use'),
  id: z.string().optional(),
  name: z.string(),
  input: z.unknown().optional(),
});

const skillInputSchema = z.object({ skill: z.string() });
const commandInputSchema = z.object({ command: z.string() });
const filePathInputSchema = z.object({ file_path: z.string() });
/** The notebook editor names its target `notebook_path`; the other editors name theirs `file_path`. */
const editInputSchema = z.union([
  filePathInputSchema,
  z
    .object({ notebook_path: z.string() })
    .transform((input) => ({ file_path: input.notebook_path })),
]);

/** The text the scan reads from a named tool's input, or `undefined` when the input is not that tool's shape. */
type InputReader = (input: unknown) => string | undefined;

const readSkill: InputReader = (input) => skillInputSchema.safeParse(input).data?.skill;
const readCommand: InputReader = (input) => commandInputSchema.safeParse(input).data?.command;
const readFilePath: InputReader = (input) => filePathInputSchema.safeParse(input).data?.file_path;
const readEditedPath: InputReader = (input) => editInputSchema.safeParse(input).data?.file_path;

/** The tools the scan reads, by name: what each call did, and how its input is read. */
const TOOLS: ReadonlyMap<string, { readonly kind: ToolUseKind; readonly read: InputReader }> =
  new Map([
    ['Skill', { kind: 'call', read: readSkill }],
    ['Read', { kind: 'read', read: readFilePath }],
    ['Bash', { kind: 'shell', read: readCommand }],
    ['Edit', { kind: 'edit', read: readEditedPath }],
    ['Write', { kind: 'edit', read: readEditedPath }],
    ['NotebookEdit', { kind: 'edit', read: readEditedPath }],
  ]);

/**
 * The tool calls an assistant's entry carries that the scan reads.
 *
 * @remarks
 * Only an entry of type `assistant` makes a tool call. The vendor also keeps
 * copies of what it sent to the model (entries of type `api-request-blob`),
 * which carry the same `tool_use` blocks with no time, sometimes before the
 * assistant's own entry is written. Read as calls they would be counted
 * without a time and would hide the real call that follows under the same id.
 *
 * @param entry - A parsed entry.
 * @returns One item per `tool_use` block naming a tool the scan reads and
 *   carrying that tool's input, in the entry's order; none when the entry is
 *   not the assistant's, or its content is text or absent.
 */
export function toolUsesOf(entry: Entry): readonly ToolUse[] {
  const content = entry.message?.content;
  if (entry.type !== 'assistant' || !Array.isArray(content)) {
    return [];
  }
  const uses: ToolUse[] = [];
  for (const block of content) {
    const use = toolUseOf(block);
    if (use !== undefined) {
      uses.push(use);
    }
  }
  return uses;
}

function toolUseOf(block: unknown): ToolUse | undefined {
  const parsed = toolUseBlockSchema.safeParse(block);
  if (!parsed.success) {
    return undefined;
  }
  const tool = TOOLS.get(parsed.data.name);
  const text = tool?.read(parsed.data.input);
  return tool === undefined || text === undefined
    ? undefined
    : { kind: tool.kind, id: parsed.data.id, text };
}
