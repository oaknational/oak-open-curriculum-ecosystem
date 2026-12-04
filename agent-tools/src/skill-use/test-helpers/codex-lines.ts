/**
 * Builders for literal lines of a Codex session record, shared by the
 * `skill-use` tests. Each returns the plain value a record line holds;
 * `recordOf` turns them into a record's text. Every value is invented.
 */
import { at } from './record-entries.js';

/** The working directory the builders' threads are started in: the tests' primary checkout. */
const CHECKOUT = '/work/primary';

/** What a test may say about a thread; the rest is a session's own thread, started at the terminal in the checkout. */
interface ThreadOptions {
  /** The session the thread belongs to; the thread's own id when omitted. */
  readonly sessionId?: string;
  readonly cwd?: string;
  /** How the thread was started: `cli`, `vscode`, `exec`, `mcp`, or `subagent` for one an agent spawned. */
  readonly source?: 'cli' | 'vscode' | 'exec' | 'mcp' | 'subagent';
  readonly threadSource?: string;
}

/** The line a record opens with. */
export const thread = (id: string, options: ThreadOptions = {}): unknown => {
  const source = options.source ?? 'cli';
  return {
    timestamp: at(0),
    type: 'session_meta',
    payload: {
      id,
      session_id: options.sessionId ?? id,
      cwd: options.cwd ?? CHECKOUT,
      source: source === 'subagent' ? { subagent: { thread_spawn: { depth: 1 } } } : source,
      thread_source: options.threadSource ?? (source === 'subagent' ? 'subagent' : 'user'),
      base_instructions: { text: 'invented base instructions' },
    },
  };
};

/** Where an older sub-agent's record names the thread that spawned it, when it names it at all. */
type ParentPlace = 'in-source' | 'top-level' | 'nowhere';

/**
 * The line a sub-agent's record opens with as an older Codex wrote it: its
 * `session_id` is its own id, or is not there, and the thread that spawned it
 * is named only as its parent.
 */
export const olderSubagentThread = (
  id: string,
  parent: { readonly id: string; readonly named: ParentPlace; readonly ownSessionId: boolean },
): unknown => ({
  timestamp: at(0),
  type: 'session_meta',
  payload: {
    id,
    ...(parent.ownSessionId ? { session_id: id } : {}),
    ...(parent.named === 'top-level' ? { parent_thread_id: parent.id } : {}),
    cwd: CHECKOUT,
    source: {
      subagent: {
        thread_spawn: {
          ...(parent.named === 'in-source' ? { parent_thread_id: parent.id } : {}),
          depth: 1,
        },
      },
    },
  },
});

/** A message the thread was sent as its user's, completed. */
export const userMessage = (n: number, text: string, id = `item-${String(n)}`): unknown => ({
  timestamp: at(n),
  type: 'event_msg',
  payload: {
    type: 'item_completed',
    item: { type: 'UserMessage', id, content: [{ type: 'text', text, text_elements: [] }] },
  },
});

const responseItem = (n: number, payload: unknown): unknown => ({
  timestamp: at(n),
  type: 'response_item',
  payload,
});

/** A shell command run through the `exec_command` function. */
export const execCommand = (n: number, callId: string, cmd: string): unknown =>
  responseItem(n, {
    type: 'function_call',
    name: 'exec_command',
    call_id: callId,
    arguments: JSON.stringify({ cmd, workdir: CHECKOUT, yield_time_ms: 1000 }),
  });

/** A function call of any name, its arguments as the platform writes them: JSON text. */
export const functionCall = (n: number, name: string, callId: string, args: unknown): unknown =>
  responseItem(n, {
    type: 'function_call',
    name,
    call_id: callId,
    arguments: typeof args === 'string' ? args : JSON.stringify(args),
  });

/** The fields a test gives a call item. */
interface CallFields {
  readonly name?: string;
  readonly call_id?: string;
  readonly input?: string;
  readonly output?: string;
  readonly status?: string;
  readonly action?: { readonly command: readonly string[] };
}

/** A call item of another type, with the fields it carries. */
export const callItem = (n: number, type: string, fields: CallFields = {}): unknown =>
  responseItem(n, { type, ...fields });

/** What an `exec_command` call returned, as the platform writes it. */
export const execCommandOutput = (
  n: number,
  callId: string,
  output: string,
  exitCode = 0,
): unknown =>
  responseItem(n, {
    type: 'function_call_output',
    call_id: callId,
    output: `Chunk ID: 1\nWall time: 0.1 seconds\nProcess exited with code ${String(exitCode)}\nOutput:\n${output}`,
  });

/** A script the model wrote for the `exec` tool. */
export const script = (n: number, callId: string, code: string): unknown =>
  responseItem(n, { type: 'custom_tool_call', name: 'exec', call_id: callId, input: code });

/** What a script returned, as the platform writes it. */
export const scriptOutput = (
  n: number,
  callId: string,
  output: string,
  outcome: 'completed' | 'failed' = 'completed',
): unknown =>
  responseItem(n, {
    type: 'custom_tool_call_output',
    call_id: callId,
    output: [
      { type: 'input_text', text: `Script ${outcome}\nWall time 0.1 seconds\nOutput:\n` },
      { type: 'input_text', text: output },
    ],
  });

/** A patch applied through the `apply_patch` tool. */
export const applyPatch = (n: number, callId: string, patch: string): unknown =>
  responseItem(n, { type: 'custom_tool_call', name: 'apply_patch', call_id: callId, input: patch });

/** The platform's own record of a command a call ran, which later versions write beside the call. */
export const commandItem = (n: number, command: string): unknown => ({
  timestamp: at(n),
  type: 'event_msg',
  payload: {
    type: 'item_completed',
    item: {
      type: 'CommandExecution',
      id: `exec-${String(n)}`,
      command: ['/bin/zsh', '-lc', command],
      aggregated_output: '',
      exit_code: 0,
    },
  },
});

/** The user message by which the platform puts a skill's file in front of the agent. */
export const skillDelivered = (n: number, adapterName: string, fileText: string): unknown =>
  responseItem(n, {
    type: 'message',
    role: 'user',
    content: [
      {
        type: 'input_text',
        text: `<skill>\n<name>${adapterName}</name>\n<path>${CHECKOUT}/.agents/skills/${adapterName}/SKILL.md</path>\n${fileText}\n</skill>`,
      },
    ],
  });

/** A user message the platform wrote itself: instructions and the environment, never the owner's words. */
export const injectedUserMessage = (n: number, text: string): unknown =>
  responseItem(n, { type: 'message', role: 'user', content: [{ type: 'input_text', text }] });

/** The line that marks a compaction. */
export const compacted = (n: number): unknown => ({
  timestamp: at(n),
  type: 'compacted',
  payload: { message: 'an invented summary', replacement_history: [] },
});

/** An adapter file that carries the skill's text. */
export const adapterWithText = (adapterName: string): string =>
  `---\nname: ${adapterName}\ndescription: An invented skill.\n---\n\n# Invented\n\nDo the invented thing.`;

/** An adapter file that holds only the old pointer to the skill's text. */
export const adapterWithPointer = (adapterName: string): string =>
  `---\nname: ${adapterName}\ndescription: An invented skill.\n---\n\nRead and follow \`.agent/skills/x/SKILL-CANONICAL.md\`.`;
