/**
 * Builders for literal session-record entries, shared by the `skill-use`
 * tests. Each returns the plain value a record line holds; a test turns it
 * into a line with `JSON.stringify`.
 */

/** The time of the nth entry of a record. */
export const at = (n: number): string => `2026-11-20T10:00:${String(n).padStart(2, '0')}.000Z`;

/** The working directory the builders' entries name: the tests' primary checkout. */
const CHECKOUT = '/work/primary';

/**
 * The entry a record opens with, naming the directory the session was
 * launched in. A record that opens with one is a session launched there,
 * whatever its later entries name.
 */
export const launchedIn = (cwd: string): unknown => ({
  type: 'attachment',
  timestamp: at(0),
  cwd,
});

/** The text the vendor writes for a typed command, with or without arguments. */
export const typedCommand = (name: string, args?: string): string =>
  [
    `<command-message>${name}</command-message>`,
    `<command-name>/${name}</command-name>`,
    ...(args === undefined ? [] : [`<command-args>${args}</command-args>`]),
  ].join('\n');

/** A prompt the owner typed. */
export const owner = (n: number, content: string, promptId?: string): unknown => ({
  type: 'user',
  timestamp: at(n),
  cwd: CHECKOUT,
  origin: { kind: 'human' },
  message: { content },
  ...(promptId === undefined ? {} : { promptId }),
});

/** A main agent's entry carrying the given content blocks. */
export const assistant = (n: number, ...blocks: readonly unknown[]): unknown => ({
  type: 'assistant',
  timestamp: at(n),
  cwd: CHECKOUT,
  message: { content: blocks },
});

/** A sub-agent's entry carrying the given content blocks. */
export const sidechain = (n: number, ...blocks: readonly unknown[]): unknown => ({
  type: 'assistant',
  timestamp: at(n),
  cwd: CHECKOUT,
  isSidechain: true,
  message: { content: blocks },
});

/**
 * The vendor's copy of a message it sent to the model: the same content
 * blocks as the assistant's entry, with no time.
 */
export const requestCopy = (...blocks: readonly unknown[]): unknown => ({
  type: 'api-request-blob',
  hash: 'h1',
  message: { role: 'assistant', content: blocks },
});

/** The entry that marks a compaction. */
export const compaction = (n: number): unknown => ({
  type: 'system',
  subtype: 'compact_boundary',
  timestamp: at(n),
});

const tool = (id: string, name: string, input: unknown): unknown => ({
  type: 'tool_use',
  id,
  name,
  input,
});

/** A skill call. */
export const call = (id: string, skill: string): unknown => tool(id, 'Skill', { skill });

/** A file read. */
export const read = (id: string, path: string): unknown => tool(id, 'Read', { file_path: path });

/** A shell command. */
export const shell = (id: string, command: string): unknown => tool(id, 'Bash', { command });

/** A file edit. */
export const edit = (id: string, path: string): unknown => tool(id, 'Edit', { file_path: path });

/** The text the platform hands the agent when it loads a skill: where the skill sits, then the adapter's body, then any arguments. */
export const loadedSkillText = (adapterName: string, body: string, args?: string): string =>
  [
    `Base directory for this skill: ${CHECKOUT}/.claude/skills/${adapterName}`,
    '',
    body,
    ...(args === undefined ? [] : ['', `ARGUMENTS: ${args}`]),
  ].join('\n');

/** The entry by which the platform delivers a loaded skill's text, to the main agent or to a sub-agent. */
export const skillDelivered = (n: number, text: string, to?: 'subagent'): unknown => ({
  type: 'user',
  timestamp: at(n),
  cwd: CHECKOUT,
  isMeta: true,
  ...(to === undefined ? {} : { isSidechain: true }),
  message: { content: [{ type: 'text', text }] },
});

/** The entry by which the platform hands loaded skills back to the agent after a compaction. */
export const skillsReattached = (
  n: number,
  ...skills: readonly { readonly name: string; readonly content: string }[]
): unknown => ({
  type: 'attachment',
  timestamp: at(n),
  cwd: CHECKOUT,
  attachment: {
    type: 'invoked_skills',
    skills: skills.map((skill) => ({ ...skill, path: `projectSettings:${skill.name}` })),
  },
});

/** The entry that carries what a tool call returned. */
export const toolResult = (n: number, id: string, content: string, failed?: 'failed'): unknown => ({
  type: 'user',
  timestamp: at(n),
  cwd: CHECKOUT,
  message: {
    content: [
      {
        type: 'tool_result',
        tool_use_id: id,
        content,
        ...(failed === undefined ? {} : { is_error: true }),
      },
    ],
  },
});

/** A record's text: one line per entry. */
export const recordOf = (...entries: readonly unknown[]): string =>
  entries.map((entry) => `${JSON.stringify(entry)}\n`).join('');
