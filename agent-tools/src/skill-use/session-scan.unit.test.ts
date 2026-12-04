/**
 * What one session record says about the use of skills. Each test scans a
 * literal record and proves the use lines, the names met that are no skill
 * now, the skills edited, or the counts.
 */
import { describe, expect, it } from 'vitest';

import { scanSessionRecord, type SessionScan } from './session-scan.js';
import type { SkillPopulation } from './skill-population.js';
import {
  assistant,
  at,
  call,
  compaction,
  edit,
  owner,
  read,
  requestCopy,
  shell,
  sidechain,
  typedCommand,
} from './test-helpers/record-entries.js';

const SESSION = 'abcdef12';

const population: SkillPopulation = {
  prefix: 'ex-',
  ids: new Set(['reason', 'plan', 'user-value']),
};

const REASON_TEXT = '/work/primary/.agent/skills/cognition/reason/SKILL-CANONICAL.md';
const PLAN_TEXT = '/work/primary/.agent/skills/planning/plan/SKILL-CANONICAL.md';

async function* stream(lines: readonly string[]): AsyncIterable<string> {
  yield* lines;
}

/** Scan a main record made of literal lines. */
const scanLines = (lines: readonly string[]): Promise<SessionScan> =>
  scanSessionRecord({ population, session: SESSION, subagentRecord: false }, stream(lines));

/** Scan a main record made of literal entries. */
const scan = (entries: readonly unknown[]): Promise<SessionScan> =>
  scanLines(entries.map((entry) => JSON.stringify(entry)));

/** Scan a sub-agent's record made of literal entries. */
const scanSubagent = (entries: readonly unknown[]): Promise<SessionScan> =>
  scanSessionRecord(
    { population, session: SESSION, subagentRecord: true },
    stream(entries.map((entry) => JSON.stringify(entry))),
  );

/** The time, user and `text_read` of each ask and call a scan found. */
const textRead = (scanned: SessionScan): readonly (readonly unknown[])[] =>
  scanned.events
    .filter((event) => event.how !== 'read' && event.how !== 'shell')
    .map((event) => [event.at, event.by, event.text_read]);

/** A tool call of any name, for the tools the shared builders do not cover. */
const tool = (id: string, name: string, input: unknown): unknown => ({
  type: 'tool_use',
  id,
  name,
  input,
});

describe('scanSessionRecord: what the owner asked for', () => {
  it('reads a typed command as an owner command', async () => {
    const { events } = await scan([owner(1, typedCommand('ex-reason'))]);

    expect(events).toEqual([
      {
        at: at(1),
        session: SESSION,
        by: 'owner',
        how: 'command',
        skill: 'reason',
        when: 'first',
        text_read: false,
      },
    ]);
  });

  it('reads a command named in a plain prompt as an owner mention', async () => {
    const { events } = await scan([owner(1, 'Look at this with /ex-reason, twice: /ex-reason.')]);

    expect(events).toEqual([
      {
        at: at(1),
        session: SESSION,
        by: 'owner',
        how: 'mention',
        skill: 'reason',
        when: 'first',
        text_read: false,
      },
    ]);
  });

  it("reads a command named in a typed command's arguments as a mention beside the command", async () => {
    const { events } = await scan([owner(1, typedCommand('ex-reason', 'then /ex-plan'))]);

    expect(events.map((event) => [event.how, event.skill])).toEqual([
      ['command', 'reason'],
      ['mention', 'plan'],
    ]);
  });

  it('reads a skill both typed and mentioned in one prompt as the command alone', async () => {
    const { events } = await scan([owner(1, typedCommand('ex-reason', 'apply /ex-reason'))]);

    expect(events.map((event) => [event.how, event.skill])).toEqual([['command', 'reason']]);
  });

  it('reads stacked commands, written as one entry each, as one command per skill and no mention of either', async () => {
    const args = '/ex-plan the design, with /ex-user-value in mind';
    const scanned = await scan([
      owner(1, typedCommand('ex-reason', args), 'p-1'),
      owner(2, typedCommand('ex-plan', args), 'p-1'),
    ]);

    expect(scanned.events.map((event) => [event.at, event.how, event.skill, event.when])).toEqual([
      [at(1), 'command', 'reason', 'first'],
      [at(1), 'mention', 'user-value', 'first'],
      [at(2), 'command', 'plan', 'first'],
    ]);
    expect([scanned.ownerPrompts, scanned.ownerLines]).toEqual([2, 1]);
  });

  it('reads two prompts that carry no prompt id as two lines', async () => {
    const scanned = await scan([
      owner(1, typedCommand('ex-reason')),
      owner(2, typedCommand('ex-plan')),
    ]);

    expect(scanned.events.map((event) => [event.skill, event.when])).toEqual([
      ['reason', 'first'],
      ['plan', 'later'],
    ]);
    expect(scanned.ownerLines).toBe(2);
  });

  it('places an ask as the first of the session, the first after a compaction, or later', async () => {
    const { events } = await scan([
      compaction(1),
      owner(2, '/ex-reason', 'p-1'),
      owner(3, '/ex-plan', 'p-2'),
      compaction(4),
      compaction(5),
      owner(6, '/ex-reason', 'p-3'),
      owner(7, '/ex-plan', 'p-4'),
    ]);

    expect(events.map((event) => [event.at, event.when])).toEqual([
      [at(2), 'first'],
      [at(3), 'later'],
      [at(6), 'after-compaction'],
      [at(7), 'later'],
    ]);
  });

  it('reads a prompt sent with an image, whose content is blocks, by its text blocks', async () => {
    const { events, ownerPrompts } = await scan([
      {
        type: 'user',
        timestamp: at(1),
        origin: { kind: 'human' },
        message: {
          content: [
            { type: 'image', source: { type: 'base64', data: 'AAAA' } },
            { type: 'text', text: 'what does this show?' },
            { type: 'text', text: 'apply /ex-reason to it' },
          ],
        },
      },
    ]);

    expect(events.map((event) => [event.by, event.how, event.skill])).toEqual([
      ['owner', 'mention', 'reason'],
    ]);
    expect(ownerPrompts).toBe(1);
  });

  it('reads a prompt the owner sent while a turn ran, kept as a queued command, as an owner prompt', async () => {
    const queued = (n: number, commandMode: string, kind: string): unknown => ({
      type: 'attachment',
      timestamp: at(n),
      attachment: {
        type: 'queued_command',
        commandMode,
        origin: { kind },
        prompt: 'and use /ex-plan',
      },
    });

    const { events, ownerPrompts, ownerLines } = await scan([
      owner(1, 'start', 'p-1'),
      queued(2, 'prompt', 'human'),
      queued(3, 'task-notification', 'human'),
      queued(4, 'prompt', 'task-notification'),
    ]);

    expect(events).toEqual([
      {
        at: at(2),
        session: SESSION,
        by: 'owner',
        how: 'mention',
        skill: 'plan',
        when: 'later',
        text_read: false,
      },
    ]);
    expect([ownerPrompts, ownerLines]).toEqual([2, 2]);
  });

  it('passes over a prompt the owner did not type', async () => {
    const { events, ownerPrompts } = await scan([
      {
        type: 'user',
        timestamp: at(1),
        origin: { kind: 'peer' },
        message: { content: '/ex-reason' },
      },
      {
        type: 'user',
        timestamp: at(2),
        origin: { kind: 'human' },
        isMeta: true,
        message: { content: '/ex-reason' },
      },
      {
        type: 'user',
        timestamp: at(3),
        origin: { kind: 'human' },
        isCompactSummary: true,
        message: { content: '/ex-reason' },
      },
      {
        type: 'user',
        timestamp: at(4),
        origin: { kind: 'human' },
        message: { content: [{ type: 'tool_result', content: '/ex-reason' }] },
      },
    ]);

    expect([events, ownerPrompts]).toEqual([[], 0]);
  });
});

describe('scanSessionRecord: what the agent did', () => {
  it('reads a skill call, a read of skill text and a shell command over skill text, in time order', async () => {
    const { events } = await scan([
      assistant(1, call('t1', 'ex-reason')),
      assistant(2, read('t2', REASON_TEXT)),
      assistant(3, shell('t3', `wc -l ${PLAN_TEXT} ${REASON_TEXT}`)),
    ]);

    expect(events.map((event) => [event.at, event.by, event.how, event.skill])).toEqual([
      [at(1), 'agent', 'call', 'reason'],
      [at(2), 'agent', 'read', 'reason'],
      [at(3), 'agent', 'shell', 'plan'],
      [at(3), 'agent', 'shell', 'reason'],
    ]);
  });

  it('marks a call as prompted when the owner named the skill in the turn, by command or by mention', async () => {
    const { events } = await scan([
      owner(1, typedCommand('ex-reason', 'and /ex-plan')),
      assistant(2, call('t1', 'ex-reason'), call('t2', 'ex-plan'), call('t3', 'ex-user-value')),
      owner(3, 'carry on'),
      assistant(4, call('t4', 'ex-reason')),
    ]);

    const calls = events.filter((event) => event.how === 'call');
    expect(calls.map((event) => [event.at, event.skill, event.prompted])).toEqual([
      [at(2), 'reason', true],
      [at(2), 'plan', true],
      [at(2), 'user-value', false],
      [at(4), 'reason', false],
    ]);
  });

  it('counts a tool call written to the record twice once', async () => {
    const { events } = await scan([
      assistant(1, read('t1', REASON_TEXT)),
      assistant(2, read('t1', REASON_TEXT), read('t2', REASON_TEXT)),
    ]);

    expect(events.map((event) => event.at)).toEqual([at(1), at(2)]);
  });

  it("reads a call from the assistant's entry alone: the vendor's untimed copy of the request neither counts nor hides it", async () => {
    const { events } = await scan([
      requestCopy(read('t1', REASON_TEXT), read('t9', PLAN_TEXT)),
      assistant(2, read('t1', REASON_TEXT)),
      requestCopy(read('t1', REASON_TEXT)),
    ]);

    expect(events).toEqual([
      { at: at(2), session: SESSION, by: 'agent', how: 'read', skill: 'reason' },
    ]);
  });

  it('reads nothing from an entry that carries no time', async () => {
    const { events, ownerPrompts } = await scan([
      { type: 'user', origin: { kind: 'human' }, message: { content: typedCommand('ex-plan') } },
      { type: 'assistant', message: { content: [read('t1', REASON_TEXT)] } },
    ]);

    expect(events).toEqual([]);
    expect(ownerPrompts).toBe(0);
  });

  it('reads nothing from an entry whose time is not a time', async () => {
    const { events, ownerPrompts } = await scan([
      {
        type: 'user',
        timestamp: 'yesterday\n/fake-home/notes',
        origin: { kind: 'human' },
        message: { content: typedCommand('ex-plan') },
      },
      {
        type: 'assistant',
        timestamp: '2026-11-20 10:00',
        message: { content: [read('t1', REASON_TEXT)] },
      },
    ]);

    expect(events).toEqual([]);
    expect(ownerPrompts).toBe(0);
  });

  it('says which working directory the record names first, whatever kind of entry names it', async () => {
    const scanned = await scan([
      { type: 'api-request-blob', hash: 'h1' },
      { type: 'attachment', cwd: '/work/primary/.claude/worktrees/lane' },
      { type: 'user', timestamp: at(1), cwd: '/work/elsewhere', message: { content: 'a prompt' } },
    ]);

    expect(scanned.cwd).toBe('/work/primary/.claude/worktrees/lane');
  });

  it('names no working directory when no entry does', async () => {
    const scanned = await scan([{ type: 'user', timestamp: at(1), message: { content: 'x' } }]);

    expect(scanned.cwd).toBeUndefined();
  });

  it('gathers a skill edited by each kind of editor', async () => {
    const scanned = await scan([
      assistant(
        1,
        tool('t1', 'Write', { file_path: REASON_TEXT }),
        tool('t2', 'NotebookEdit', {
          notebook_path: '/work/primary/.agent/skills/planning/plan/notes.ipynb',
        }),
        tool('t3', 'Edit', {
          file_path: '/work/primary/.agent/skills/planning/user-value/SKILL-CANONICAL.md',
        }),
      ),
    ]);

    expect([...scanned.authored]).toEqual(['reason', 'plan', 'user-value']);
  });

  it('gathers the skills the record edited, and leaves the read lines unmarked', async () => {
    const scanned = await scan([
      assistant(1, read('t1', REASON_TEXT), edit('t2', REASON_TEXT)),
      sidechain(2, edit('t3', PLAN_TEXT)),
    ]);

    expect([...scanned.authored]).toEqual(['reason', 'plan']);
    expect(scanned.events).toEqual([
      { at: at(1), session: SESSION, by: 'agent', how: 'read', skill: 'reason' },
    ]);
  });
});

describe('scanSessionRecord: whether the text was read', () => {
  it.each([
    ['counts its lines', `wc -l ${REASON_TEXT}`, false],
    ['lists it', `ls -la ${REASON_TEXT}`, false],
    [
      'searches it and prints the head of the matches',
      `grep -n Use ${REASON_TEXT} | head -5`,
      false,
    ],
    ['prints it', `cat ${REASON_TEXT}`, true],
    [
      'prints part of it after another command',
      `cd /work/primary && sed -n 1,40p ${REASON_TEXT}`,
      true,
    ],
    ['prints it through a program named by its path', `/usr/bin/head -20 ${REASON_TEXT}`, true],
  ])(
    'a shell command that %s is a shell line, and a read of the text only when it prints it',
    async (_what, command, read) => {
      const scanned = await scan([
        owner(1, typedCommand('ex-reason')),
        assistant(2, shell('t1', command)),
      ]);

      expect(scanned.events.map((event) => [event.how, event.text_read])).toEqual([
        ['command', read],
        ['shell', undefined],
      ]);
    },
  );

  it('holds for an ask and a call when the agent reads the text later in the turn', async () => {
    const scanned = await scan([
      owner(1, typedCommand('ex-reason')),
      assistant(2, call('t1', 'ex-reason')),
      assistant(3, read('t2', REASON_TEXT)),
    ]);

    expect(textRead(scanned)).toEqual([
      [at(1), 'owner', true],
      [at(2), 'agent', true],
    ]);
  });

  it('holds when the text was read in an earlier turn, with no compaction since', async () => {
    const scanned = await scan([
      owner(1, 'start', 'p-1'),
      assistant(2, shell('t1', `cat ${REASON_TEXT}`)),
      owner(3, typedCommand('ex-reason'), 'p-2'),
    ]);

    expect(textRead(scanned)).toEqual([[at(3), 'owner', true]]);
  });

  it('does not hold after a compaction with no new read', async () => {
    const scanned = await scan([
      assistant(1, read('t1', REASON_TEXT)),
      compaction(2),
      owner(3, typedCommand('ex-reason')),
      assistant(4, call('t2', 'ex-reason')),
    ]);

    expect(textRead(scanned)).toEqual([
      [at(3), 'owner', false],
      [at(4), 'agent', false],
    ]);
  });

  it("holds for a read made after the owner's next prompt, in the same stretch of the session", async () => {
    const scanned = await scan([
      owner(1, typedCommand('ex-reason'), 'p-1'),
      assistant(2, call('t0', 'ex-reason')),
      {
        type: 'attachment',
        timestamp: at(3),
        attachment: {
          type: 'queued_command',
          commandMode: 'prompt',
          origin: { kind: 'human' },
          prompt: 'one more thing',
        },
      },
      owner(4, 'something else', 'p-2'),
      assistant(5, read('t1', REASON_TEXT)),
    ]);

    expect(textRead(scanned)).toEqual([
      [at(1), 'owner', true],
      [at(2), 'agent', true],
    ]);
  });

  it('does not hold when a compaction lies between the ask and the read, whatever prompts lie between', async () => {
    const scanned = await scan([
      owner(1, typedCommand('ex-reason'), 'p-1'),
      owner(2, 'something else', 'p-2'),
      compaction(3),
      assistant(4, read('t1', REASON_TEXT)),
    ]);

    expect(textRead(scanned)).toEqual([[at(1), 'owner', false]]);
  });

  it('is decided at a compaction: a read after it does not reach back, and serves what follows', async () => {
    const scanned = await scan([
      owner(1, typedCommand('ex-reason')),
      compaction(2),
      assistant(3, read('t1', REASON_TEXT), call('t2', 'ex-reason')),
    ]);

    expect(textRead(scanned)).toEqual([
      [at(1), 'owner', false],
      [at(3), 'agent', true],
    ]);
    expect(scanned.events.find((event) => event.how === 'call')?.prompted).toBe(true);
  });

  it("is not served by a sub-agent's read", async () => {
    const scanned = await scan([
      owner(1, typedCommand('ex-reason')),
      sidechain(2, read('t1', REASON_TEXT)),
    ]);

    expect(textRead(scanned)).toEqual([[at(1), 'owner', false]]);
  });

  it('is read per skill', async () => {
    const scanned = await scan([
      owner(1, typedCommand('ex-reason', 'and /ex-plan')),
      assistant(2, read('t1', PLAN_TEXT)),
    ]);

    expect(
      scanned.events
        .filter((event) => event.by === 'owner')
        .map((event) => [event.skill, event.text_read]),
    ).toEqual([
      ['reason', false],
      ['plan', true],
    ]);
  });
});

describe('scanSessionRecord: sub-agents', () => {
  it("reads every tool call of a sub-agent's record as the sub-agent's, with nothing derived", async () => {
    const { events } = await scanSubagent([
      assistant(1, call('t1', 'ex-reason')),
      sidechain(2, read('t2', REASON_TEXT)),
      assistant(3, shell('t3', `head ${REASON_TEXT}`)),
    ]);

    expect(events).toEqual([
      { at: at(1), session: SESSION, by: 'subagent', how: 'call', skill: 'reason' },
      { at: at(2), session: SESSION, by: 'subagent', how: 'read', skill: 'reason' },
      { at: at(3), session: SESSION, by: 'subagent', how: 'shell', skill: 'reason' },
    ]);
  });

  it("reads a sub-agent's entry in a main record as the sub-agent's", async () => {
    const { events } = await scan([sidechain(1, call('t1', 'ex-reason'), read('t2', REASON_TEXT))]);

    expect(events.map((event) => [event.by, event.how])).toEqual([
      ['subagent', 'call'],
      ['subagent', 'read'],
    ]);
  });
});

describe('scanSessionRecord: names and counts', () => {
  it('counts a name that carries the prefix and is no skill now, once for each owner line and each call, and logs nothing for it', async () => {
    const scanned = await scan([
      owner(1, typedCommand('ex-renamed-away', 'as /ex-renamed-away says, and /ex-gone'), 'p-1'),
      owner(2, typedCommand('ex-reason', 'as /ex-renamed-away says, and /ex-gone'), 'p-1'),
      assistant(3, call('t1', 'ex-renamed-away'), call('t2', 'ex-renamed-away')),
      sidechain(4, call('t3', 'ex-gone')),
      owner(5, '/clear and /other-estate are no concern here', 'p-2'),
      assistant(6, call('t4', 'vendor:deploy')),
    ]);

    expect([...scanned.notSkillsNow]).toEqual([
      ['ex-renamed-away', 3],
      ['ex-gone', 2],
    ]);
    expect(scanned.events.map((event) => event.skill)).toEqual(['reason']);
  });

  it('counts the owner prompts, the owner lines and the compactions of a main record', async () => {
    const scanned = await scan([
      owner(1, 'one', 'p-1'),
      owner(2, 'two', 'p-1'),
      compaction(3),
      owner(4, 'three', 'p-2'),
      compaction(5),
    ]);

    expect([scanned.ownerPrompts, scanned.ownerLines, scanned.compactions]).toEqual([3, 2, 2]);
  });

  it('passes over a line that is not a record entry', async () => {
    const scanned = await scanLines([
      '',
      JSON.stringify(owner(1, typedCommand('ex-reason'))),
      '{"type":"assistant","message":{"content":[{"type":"tool_use","na',
    ]);

    expect(scanned.events.map((event) => event.skill)).toEqual(['reason']);
  });
});
