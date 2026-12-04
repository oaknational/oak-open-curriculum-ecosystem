/**
 * What a Codex record's line says an agent did: the commands it ran, the
 * files it patched, what a call returned, and a skill's text the platform
 * delivered.
 *
 * @remarks
 * Codex has no tool that calls a skill and none that reads a file: an agent
 * opens a skill's text with a shell command, so every such use is a `shell`
 * one. The model's calls are read from the `response_item` lines alone, in
 * the three forms the records hold:
 *
 * - `exec_command`, a function call whose arguments carry the command;
 * - `exec`, a script the model wrote that runs commands through the
 *   platform's tools. The commands are the script's string literals, so each
 *   literal is read as a command line, and a literal that is a patch as a
 *   patch;
 * - `apply_patch`, whose input is a patch. Only the patch's file headers
 *   name the files edited; its body is file content and is not read.
 *
 * Later versions also write a completed `CommandExecution` or `FileChange`
 * item for each command and patch. Those repeat the calls under ids of their
 * own, so they are not read: one source for each fact.
 *
 * What a call returned opens with the platform's own lines (whether the
 * script or the process failed, how long it ran) and then `Output:`. Only
 * what follows is the command's output, and a failed call returned no text.
 *
 * When the owner names a skill with `$<name>`, the platform may put the
 * skill's file in front of the agent as a user message wrapped in `<skill>`,
 * with the file's name and path. The wrapped file is the adapter's, so
 * whether it carries the skill's text is judged as a read of that file is.
 *
 * @packageDocumentation
 */

import { z } from 'zod';

import { parseJsonLine } from '../core/parse-json-line.js';

import type { CodexLine } from './codex-line.js';
import type { ToolResult } from './delivered-text.js';
import type { ToolUse } from './entry.js';

const responseItemSchema = z.object({
  type: z.string(),
  name: z.string().optional(),
  call_id: z.string().optional(),
  arguments: z.string().optional(),
  input: z.string().optional(),
  role: z.string().optional(),
  content: z.unknown().optional(),
  output: z.unknown().optional(),
});

type ResponseItem = z.infer<typeof responseItemSchema>;

function responseItemOf(line: CodexLine): ResponseItem | undefined {
  return line.type === 'response_item'
    ? responseItemSchema.safeParse(line.payload).data
    : undefined;
}

const commandArgumentsSchema = z.object({ cmd: z.string() });

/**
 * The tool calls a line carries that the scan reads.
 *
 * @param line - A record line.
 * @returns A shell command for a call that ran one, and an edit for each
 *   file a patch names; none for any other line.
 */
export function codexToolUsesOf(line: CodexLine): readonly ToolUse[] {
  const item = responseItemOf(line);
  if (item?.type === 'function_call') {
    return item.name === 'exec_command' ? commandUsesOf(item.call_id, item.arguments) : [];
  }
  return item?.type === 'custom_tool_call' ? customToolUsesOf(item) : [];
}

/** The shell command an `exec_command` call ran, when its arguments carry one. */
function commandUsesOf(
  id: string | undefined,
  callArguments: string | undefined,
): readonly ToolUse[] {
  const parsed = commandArgumentsSchema.safeParse(parseJsonLine(callArguments ?? ''));
  return parsed.success ? [{ kind: 'shell', id, text: parsed.data.cmd }] : [];
}

/** What a custom tool call did: a patch's edits, or what a script ran. */
function customToolUsesOf(item: ResponseItem): readonly ToolUse[] {
  if (item.input === undefined) {
    return [];
  }
  if (item.name === 'apply_patch') {
    return editsOf(item.input);
  }
  return item.name === 'exec' ? scriptUsesOf(item.call_id, item.input) : [];
}

/** A quoted string literal of a script: its quote, then its content with escapes. */
const STRING_LITERAL = /(["'`])((?:\\.|(?!\1)[^\\])*)\1/gsu;
const ESCAPE = /\\(.)/gsu;
const ESCAPED: ReadonlyMap<string, string> = new Map([
  ['n', '\n'],
  ['t', '\t'],
  ['r', '\r'],
]);
const PATCH_OPENING = '*** Begin Patch';

/** What a script's string literals say it ran: one shell command over all its command lines, and its patches' edits. */
function scriptUsesOf(id: string | undefined, script: string): readonly ToolUse[] {
  const commands: string[] = [];
  const edits: ToolUse[] = [];
  for (const match of script.matchAll(STRING_LITERAL)) {
    const literal = (match[2] ?? '').replaceAll(
      ESCAPE,
      (_, escaped: string) => ESCAPED.get(escaped) ?? escaped,
    );
    if (literal.trimStart().startsWith(PATCH_OPENING)) {
      edits.push(...editsOf(literal));
    } else {
      commands.push(literal);
    }
  }
  return commands.length === 0
    ? edits
    : [{ kind: 'shell', id, text: commands.join('\n') }, ...edits];
}

/** A patch's line that names a file it adds, updates, deletes or moves to. */
const PATCH_FILE = /^\*\*\* (?:Add File|Update File|Delete File|Move to): (.+)$/u;

/** An edit for each file a patch's headers name. An edit carries no id: it is no line, and marks its skill once however often it is met. */
function editsOf(patch: string): readonly ToolUse[] {
  const edits: ToolUse[] = [];
  for (const line of patch.split('\n')) {
    const path = PATCH_FILE.exec(line.trim())?.[1];
    if (path !== undefined) {
      edits.push({ kind: 'edit', id: undefined, text: path });
    }
  }
  return edits;
}

const textBlockSchema = z.object({ text: z.string() });

/** The texts of a message's or an output's blocks; the text itself when it is text. */
function textsOf(content: unknown): readonly string[] {
  if (typeof content === 'string') {
    return [content];
  }
  if (!Array.isArray(content)) {
    return [];
  }
  const texts: string[] = [];
  for (const block of content) {
    const parsed = textBlockSchema.safeParse(block);
    if (parsed.success) {
      texts.push(parsed.data.text);
    }
  }
  return texts;
}

/** The line after which a call's output is the command's own. */
const OUTPUT_OPENING = '\nOutput:\n';
const SCRIPT_FAILED = 'Script failed';
const PROCESS_FAILED = /Process exited with code (?!0\b)-?\d+/u;

/**
 * What a tool call returned.
 *
 * @param line - A record line.
 * @returns The id of the call the line answers and the command's output,
 *   `undefined` where the platform says the call failed; `undefined` for a
 *   line that answers no call.
 */
export function codexToolResultOf(line: CodexLine): ToolResult | undefined {
  const item = responseItemOf(line);
  if (item?.call_id === undefined || !OUTPUT_ITEMS.has(item.type)) {
    return undefined;
  }
  return { id: item.call_id, text: commandOutputIn(textsOf(item.output).join('\n')) };
}

const OUTPUT_ITEMS: ReadonlySet<string> = new Set([
  'function_call_output',
  'custom_tool_call_output',
]);

/** The command's own output in what a call returned; `undefined` where the platform's opening lines say it failed. */
function commandOutputIn(returned: string): string | undefined {
  const opening = returned.indexOf(OUTPUT_OPENING);
  if (opening === -1) {
    return returned;
  }
  const head = returned.slice(0, opening);
  return head.startsWith(SCRIPT_FAILED) || PROCESS_FAILED.test(head)
    ? undefined
    : returned.slice(opening + OUTPUT_OPENING.length);
}

/** A skill's file the platform put in front of the agent. */
export interface DeliveredSkillFile {
  /** The path of the file delivered, as the platform names it. */
  readonly path: string;
  /** The file's text. */
  readonly text: string;
}

const SKILL_FILE = /^<skill>\s*<name>[^<]*<\/name>\s*<path>([^<]*)<\/path>(.*)$/su;
const SKILL_CLOSE = '</skill>';

/**
 * The skill files a line delivers.
 *
 * @param line - A record line.
 * @returns One item for each `<skill>` block of a user message; none for any
 *   other line.
 */
export function codexSkillFilesDeliveredBy(line: CodexLine): readonly DeliveredSkillFile[] {
  const item = responseItemOf(line);
  if (item?.type !== 'message' || item.role !== 'user') {
    return [];
  }
  const delivered: DeliveredSkillFile[] = [];
  for (const text of textsOf(item.content)) {
    const file = skillFileIn(text);
    if (file !== undefined) {
      delivered.push(file);
    }
  }
  return delivered;
}

/** The skill file a `<skill>` block wraps, when the text is one. */
function skillFileIn(text: string): DeliveredSkillFile | undefined {
  const match = SKILL_FILE.exec(text.trim());
  if (match === null) {
    return undefined;
  }
  const [, path = '', body = ''] = match;
  return {
    path,
    text: body.endsWith(SKILL_CLOSE) ? body.slice(0, -SKILL_CLOSE.length) : body,
  };
}
