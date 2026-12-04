/**
 * What one Codex session record says about the use of skills. Each test
 * scans a literal record and proves the use lines, the skills edited, or the
 * counts.
 */
import { describe, expect, it } from 'vitest';

import { scanCodexRecord, type CodexRecordScan } from './codex-scan.js';
import type { SkillPopulation } from './skill-population.js';
import {
  adapterWithPointer,
  adapterWithText,
  applyPatch,
  commandItem,
  compacted,
  execCommand,
  execCommandOutput,
  injectedUserMessage,
  script,
  scriptOutput,
  skillDelivered,
  thread,
  userMessage,
} from './test-helpers/codex-lines.js';
import { at } from './test-helpers/record-entries.js';

const SESSION = 'abcdef12';
const THREAD = 'abcdef12-1111-7111-8111-111111111111';

const population: SkillPopulation = {
  prefix: 'ex-',
  ids: new Set(['reason', 'plan']),
};

const REASON_ADAPTER = '.agents/skills/ex-reason/SKILL.md';
const REASON_CANONICAL = '.agent/skills/cognition/reason/SKILL-CANONICAL.md';

async function* stream(lines: readonly string[]): AsyncIterable<string> {
  yield* lines;
}

/** What a test may say about the record scanned; the rest is a session's own thread, typed into. */
interface Scanned {
  readonly subagentRecord?: boolean;
  readonly ownerTyped?: boolean;
}

/** Scan a record made of literal lines of text. */
const scanText = (lines: readonly string[], scanned: Scanned = {}): Promise<CodexRecordScan> =>
  scanCodexRecord(
    {
      population,
      session: SESSION,
      subagentRecord: scanned.subagentRecord ?? false,
      ownerTyped: scanned.ownerTyped ?? true,
    },
    stream(lines),
  );

/** Scan a record made of literal lines. */
const scan = (lines: readonly unknown[], scanned: Scanned = {}): Promise<CodexRecordScan> =>
  scanText(
    lines.map((line) => JSON.stringify(line)),
    scanned,
  );

describe('scanCodexRecord: what the owner asked for', () => {
  it("reads the platform's invocation of a skill, `$<name>`, as an owner command", async () => {
    const { events } = await scan([thread(THREAD), userMessage(1, 'run $ex-reason over this')]);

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

  it('reads a slash and a name, which the platform gives no meaning, as a mention', async () => {
    const { events } = await scan([thread(THREAD), userMessage(1, 'would /ex-plan help here?')]);

    expect(events.map((event) => [event.how, event.skill])).toEqual([['mention', 'plan']]);
  });

  it('reads the skills one message invokes as the commands of one typed line', async () => {
    const scanned = await scan([
      thread(THREAD),
      userMessage(1, 'no skill named'),
      userMessage(2, '$ex-reason then $ex-plan, and $ex-reason again'),
    ]);

    expect(scanned.events.map((event) => [event.how, event.skill, event.when])).toEqual([
      ['command', 'reason', 'later'],
      ['command', 'plan', 'later'],
    ]);
    expect(scanned.ownerLines).toBe(2);
  });

  it('reads no skill from a name without the prefix, a shell variable or a price', async () => {
    const scanned = await scan([
      thread(THREAD),
      userMessage(1, 'set $HOME, $reason, pay $5 and US$ex-plan'),
    ]);

    expect(scanned.events).toEqual([]);
    expect([...scanned.notSkillsNow]).toEqual([]);
  });

  it('counts one message as one owner prompt, whatever dollar tokens and however many skills it holds', async () => {
    const scanned = await scan([
      thread(THREAD),
      userMessage(1, 'set $HOME, $reason, pay $5'),
      userMessage(2, 'run $ex-reason, then $ex-plan, then $ex-gone'),
    ]);

    expect([scanned.ownerPrompts, scanned.ownerLines]).toEqual([2, 2]);
    expect(scanned.events.map((event) => [event.how, event.skill])).toEqual([
      ['command', 'reason'],
      ['command', 'plan'],
    ]);
    expect([...scanned.notSkillsNow]).toEqual([['ex-gone', 1]]);
  });

  it('counts a name that carries the prefix and is no skill now, and writes no line for it', async () => {
    const scanned = await scan([thread(THREAD), userMessage(1, 'try $ex-gone')]);

    expect(scanned.events).toEqual([]);
    expect([...scanned.notSkillsNow]).toEqual([['ex-gone', 1]]);
  });

  it('reads no owner line from the user messages the platform writes itself, whatever they name', async () => {
    const scanned = await scan([
      thread(THREAD),
      injectedUserMessage(1, '# Instructions\n\nUse $ex-reason and /ex-plan when they apply.'),
    ]);

    expect(scanned.events).toEqual([]);
    expect(scanned.ownerPrompts).toBe(0);
  });

  it('reads no owner line from a thread no person types into', async () => {
    const scanned = await scan([thread(THREAD, { source: 'exec' }), userMessage(1, '$ex-reason')], {
      ownerTyped: false,
    });

    expect(scanned.events).toEqual([]);
    expect(scanned.ownerPrompts).toBe(0);
  });

  it('marks the first ask after a compaction', async () => {
    const { events } = await scan([
      thread(THREAD),
      userMessage(1, '$ex-reason'),
      compacted(2),
      userMessage(3, '$ex-plan'),
      userMessage(4, '$ex-reason'),
    ]);

    expect(events.map((event) => [event.skill, event.when])).toEqual([
      ['reason', 'first'],
      ['plan', 'after-compaction'],
      ['reason', 'later'],
    ]);
  });
});

describe('scanCodexRecord: what the agent did', () => {
  it("reads a shell command over a skill's adapter file as an agent's shell line", async () => {
    const { events } = await scan([thread(THREAD), execCommand(1, 'c1', `cat ${REASON_ADAPTER}`)]);

    expect(events).toEqual([
      { at: at(1), session: SESSION, by: 'agent', how: 'shell', skill: 'reason' },
    ]);
  });

  it('reads the commands a script runs from its string literals, one line for the script', async () => {
    const { events } = await scan([
      thread(THREAD),
      script(
        1,
        'c1',
        `const a = await tools.exec_command({ cmd: "sed -n '1,40p' ${REASON_CANONICAL}" });\ntext(a);\nconst b = await tools.exec_command({ cmd: 'wc -l ${REASON_CANONICAL}' });`,
      ),
    ]);

    expect(events).toEqual([
      { at: at(1), session: SESSION, by: 'agent', how: 'shell', skill: 'reason' },
    ]);
  });

  it("writes one line for a command the record holds twice: the call, and the platform's own item for it", async () => {
    const { events } = await scan([
      thread(THREAD),
      execCommand(1, 'c1', `cat ${REASON_CANONICAL}`),
      commandItem(2, `cat ${REASON_CANONICAL}`),
    ]);

    expect(events.map((event) => event.at)).toEqual([at(1)]);
  });

  it('reads a call the record holds twice under one id once', async () => {
    const { events } = await scan([
      thread(THREAD),
      execCommand(1, 'c1', `cat ${REASON_CANONICAL}`),
      execCommand(2, 'c1', `cat ${REASON_CANONICAL}`),
    ]);

    expect(events.map((event) => event.at)).toEqual([at(1)]);
  });

  it("writes no line for a path into a skill's logs or evals", async () => {
    const { events } = await scan([
      thread(THREAD),
      execCommand(1, 'c1', 'cat .agent/skills/cognition/reason/logs/use.jsonl'),
    ]);

    expect(events).toEqual([]);
  });

  it("marks a skill whose file a patch names as one the record worked on, and reads nothing from the patch's body", async () => {
    const scanned = await scan([
      thread(THREAD),
      applyPatch(
        1,
        'c1',
        `*** Begin Patch\n*** Update File: ${REASON_CANONICAL}\n@@\n-old\n+see .agent/skills/planning/plan/SKILL-CANONICAL.md\n*** End Patch`,
      ),
    ]);

    expect(scanned.events).toEqual([]);
    expect([...scanned.authored]).toEqual(['reason']);
  });

  it('reads a patch a script applies as a patch and not as a command', async () => {
    const scanned = await scan([
      thread(THREAD),
      script(
        1,
        'c1',
        String.raw`await tools.apply_patch("*** Begin Patch\n*** Add File: ${REASON_CANONICAL}\n+text\n*** End Patch");`,
      ),
    ]);

    expect(scanned.events).toEqual([]);
    expect([...scanned.authored]).toEqual(['reason']);
  });

  it("reads a sub-agent's commands as its own, with nothing derived, and none of its messages", async () => {
    const scanned = await scan(
      [
        thread(THREAD, { source: 'subagent' }),
        userMessage(1, '$ex-plan'),
        execCommand(2, 'c1', `cat ${REASON_CANONICAL}`),
      ],
      { subagentRecord: true, ownerTyped: false },
    );

    expect(scanned.events).toEqual([
      { at: at(2), session: SESSION, by: 'subagent', how: 'shell', skill: 'reason' },
    ]);
  });
});

/** Whether the one ask of a record had its text read. */
const askRead = async (...lines: readonly unknown[]): Promise<boolean | undefined> => {
  const { events } = await scan([thread(THREAD), userMessage(1, '$ex-reason'), ...lines]);
  return events.find((event) => event.by === 'owner')?.text_read;
};

describe('scanCodexRecord: whether the text was read', () => {
  it('is read when a command prints the canonical file', async () => {
    expect(await askRead(execCommand(2, 'c1', `cat ${REASON_CANONICAL}`))).toBe(true);
  });

  it('is not read when a command only names the path', async () => {
    expect(await askRead(execCommand(2, 'c1', `wc -l ${REASON_CANONICAL}`))).toBe(false);
  });

  it('is read when a script prints the canonical file', async () => {
    expect(
      await askRead(
        script(2, 'c1', `text(await tools.exec_command({cmd: "cat ${REASON_CANONICAL}"}));`),
      ),
    ).toBe(true);
  });

  it("is read when a command prints the adapter file and what came back was the skill's text", async () => {
    expect(
      await askRead(
        execCommand(2, 'c1', `cat ${REASON_ADAPTER}`),
        execCommandOutput(3, 'c1', adapterWithText('ex-reason')),
      ),
    ).toBe(true);
  });

  it('is not read when the adapter file printed holds only the pointer', async () => {
    expect(
      await askRead(
        execCommand(2, 'c1', `cat ${REASON_ADAPTER}`),
        execCommandOutput(3, 'c1', adapterWithPointer('ex-reason')),
      ),
    ).toBe(false);
  });

  it('is not read when the command over the adapter file failed', async () => {
    expect(
      await askRead(
        execCommand(2, 'c1', `cat ${REASON_ADAPTER}`),
        execCommandOutput(3, 'c1', 'cat: no such file', 1),
      ),
    ).toBe(false);
  });

  it("is read when a script prints the adapter file, past the platform's opening lines", async () => {
    expect(
      await askRead(
        script(2, 'c1', `text(await tools.exec_command({cmd: "cat ${REASON_ADAPTER}"}));`),
        scriptOutput(3, 'c1', adapterWithText('ex-reason')),
      ),
    ).toBe(true);
  });

  it('is not read when the script over the adapter file failed', async () => {
    expect(
      await askRead(
        script(2, 'c1', `text(await tools.exec_command({cmd: "cat ${REASON_ADAPTER}"}));`),
        scriptOutput(3, 'c1', 'an invented failure', 'failed'),
      ),
    ).toBe(false);
  });

  it("is read when the platform delivers the skill's file and the file carries the text", async () => {
    expect(await askRead(skillDelivered(2, 'ex-reason', adapterWithText('ex-reason')))).toBe(true);
  });

  it('is not read when the file the platform delivers holds only the pointer', async () => {
    expect(await askRead(skillDelivered(2, 'ex-reason', adapterWithPointer('ex-reason')))).toBe(
      false,
    );
  });

  it('is not read when the only print was before a compaction and the ask after it', async () => {
    const { events } = await scan([
      thread(THREAD),
      execCommand(1, 'c1', `cat ${REASON_CANONICAL}`),
      compacted(2),
      userMessage(3, '$ex-reason'),
    ]);

    expect(events.find((event) => event.by === 'owner')?.text_read).toBe(false);
  });
});

describe('scanCodexRecord: what it passes over', () => {
  it('counts the lines that are no record line, passes over them, and reads the rest', async () => {
    const scanned = await scanText([
      JSON.stringify(thread(THREAD)),
      '{"timestamp":"2026-11-20T10:00:01.000Z","type":"event_msg","payl',
      '["a list, not a record line"]',
      '',
      JSON.stringify(userMessage(2, '$ex-reason')),
    ]);

    expect(scanned.linesNotRead).toBe(2);
    expect(scanned.events.map((event) => event.skill)).toEqual(['reason']);
  });

  it('passes over a line whose time is no time', async () => {
    const { events } = await scan([
      thread(THREAD),
      { ...Object(execCommand(1, 'c1', `cat ${REASON_CANONICAL}`)), timestamp: 'yesterday' },
    ]);

    expect(events).toEqual([]);
  });

  it('says where the thread was started', async () => {
    const scanned = await scan([thread(THREAD, { cwd: '/work/elsewhere' })]);

    expect(scanned.cwd).toBe('/work/elsewhere');
  });
});
