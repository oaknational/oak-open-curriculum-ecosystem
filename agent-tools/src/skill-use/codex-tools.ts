/**
 * What a Codex record's line says an agent did: the commands it ran, the
 * files it patched, and what a call returned.
 *
 * @remarks
 * Codex has no tool that calls a skill and none that reads a file: an agent
 * opens a skill's text with a shell command, so every such use is a `shell`
 * one. The model's calls are read from the `response_item` lines alone, in
 * these forms:
 *
 * - `exec_command`, a function call whose arguments carry the command;
 * - `shell` and `shell_command`, the function calls of versions without
 *   `exec_command`. Their command is a line of text, or a program and its
 *   arguments; where the program is a shell given a script, the script is
 *   the command;
 * - `exec`, a script the model wrote that runs commands through the
 *   platform's tools. The commands are the script's string literals, so each
 *   literal is read as a command line, and a literal that is a patch as a
 *   patch;
 * - `apply_patch`, a custom tool call whose input is a patch. Only the
 *   patch's file headers name the files edited; its body is file content and
 *   is not read.
 *
 * A call item of any other form is not read, and is counted
 * ({@link codexCallNotRead}): a call of another name, a call of one of these
 * names whose arguments are of another shape, and an item of another call
 * type. Most such calls run no command, but the reader cannot tell one that
 * does, so a count of them stands beside what was read.
 *
 * Later versions also write a completed `CommandExecution` or `FileChange`
 * item for each command and patch. Those repeat the calls under ids of their
 * own, so they are not read: one source for each fact.
 *
 * What a call returned opens with the platform's own lines (whether the
 * script or the process failed, how long it ran) and then `Output:`. Only
 * what follows is the command's output, and a failed call returned no text.
 *
 * @packageDocumentation
 */

import { z } from 'zod';

import { parseJsonLine } from '../core/parse-json-line.js';

import type { CodexLine } from './codex-line.js';
import { responseItemOf, textsOf, type ResponseItem } from './codex-response-item.js';
import type { ToolResult } from './delivered-text.js';
import type { ToolUse } from './entry.js';

const execArgumentsSchema = z.object({ cmd: z.string() });
const shellArgumentsSchema = z.object({ command: z.union([z.string(), z.array(z.string())]) });

/**
 * The tool calls a line carries that the scan reads.
 *
 * @param line - A record line.
 * @returns A shell command for a call that ran one, and an edit for each
 *   file a patch names; none for any other line.
 */
export function codexToolUsesOf(line: CodexLine): readonly ToolUse[] {
  return readCall(responseItemOf(line)) ?? [];
}

/** An item's type that is a tool call's: `function_call`, `custom_tool_call` and whatever else ends so. */
const CALL_SUFFIX = '_call';

/**
 * Whether a line is a tool call of a form the scan does not read.
 *
 * @param line - A record line.
 * @returns `true` for a call item no use can be read from because its form
 *   is not one the reader knows; `false` for a call that was read, whatever
 *   it ran, and for a line that is no call.
 */
export function codexCallNotRead(line: CodexLine): boolean {
  const item = responseItemOf(line);
  return item !== undefined && item.type.endsWith(CALL_SUFFIX) && readCall(item) === undefined;
}

/** What a call did, or `undefined` where its form is not one the reader reads. */
function readCall(item: ResponseItem | undefined): readonly ToolUse[] | undefined {
  if (item?.type === 'function_call') {
    return functionUsesOf(item);
  }
  return item?.type === 'custom_tool_call' ? customToolUsesOf(item) : undefined;
}

/** The shell command a function call ran, when it is one of the shell functions and its arguments carry a command. */
function functionUsesOf(item: ResponseItem): readonly ToolUse[] | undefined {
  const callArguments = parseJsonLine(item.arguments ?? '');
  const text =
    item.name === 'exec_command'
      ? execArgumentsSchema.safeParse(callArguments).data?.cmd
      : commandLineOf(item.name, callArguments);
  return text === undefined ? undefined : [{ kind: 'shell', id: item.call_id, text }];
}

const SHELL_FUNCTIONS: ReadonlySet<string> = new Set(['shell', 'shell_command']);
const SHELLS: ReadonlySet<string> = new Set(['bash', 'zsh', 'sh']);
/** The option by which a shell is given a script: `-c`, alone or after others, as in `-lc`. */
const SCRIPT_OPTION = /^-[a-z]*c$/u;

/** The command line a `shell` or `shell_command` call ran. */
function commandLineOf(name: string | undefined, callArguments: unknown): string | undefined {
  if (!SHELL_FUNCTIONS.has(name ?? '')) {
    return undefined;
  }
  const command = shellArgumentsSchema.safeParse(callArguments).data?.command;
  return command === undefined || typeof command === 'string' ? command : commandLineIn(command);
}

/** The command line a program and its arguments make: the script, where the program is a shell given one. */
function commandLineIn(argv: readonly string[]): string {
  const [program = '', option = '', script] = argv;
  const isShell = SHELLS.has(program.slice(program.lastIndexOf('/') + 1));
  return isShell && SCRIPT_OPTION.test(option) && script !== undefined ? script : argv.join(' ');
}

/** What a custom tool call did: a patch's edits, or what a script ran; `undefined` for another tool's, or one with no input. */
function customToolUsesOf(item: ResponseItem): readonly ToolUse[] | undefined {
  if (item.input === undefined) {
    return undefined;
  }
  if (item.name === 'apply_patch') {
    return editsOf(item.input);
  }
  return item.name === 'exec' ? scriptUsesOf(item.call_id, item.input) : undefined;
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
