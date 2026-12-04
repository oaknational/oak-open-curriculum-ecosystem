/**
 * Whether a skill's text reached the main agent by a way other than reading
 * the canonical file: the platform delivering it when the skill loads, the
 * platform handing it back after a compaction, or a read of an adapter file.
 * In each, the text counts only when it is the skill's text and not the old
 * two-line pointer to it. Each test scans a literal record.
 */
import { describe, expect, it } from 'vitest';

import { scanSessionRecord, type SessionScan } from './session-scan.js';
import type { SkillPopulation } from './skill-population.js';
import {
  assistant,
  at,
  call,
  compaction,
  loadedSkillText,
  owner,
  read,
  shell,
  skillDelivered,
  skillsReattached,
  toolResult,
  typedCommand,
} from './test-helpers/record-entries.js';

const SESSION = 'abcdef12';

const population: SkillPopulation = { prefix: 'ex-', ids: new Set(['reason', 'plan']) };

/** The body of an adapter that carries its skill's text. */
const BODY = [
  '<!-- Generated from `.agent/skills/cognition/reason/SKILL-CANONICAL.md`; edit that file, then run pnpm skills:generate -->',
  '',
  '# Reason',
  '',
  'Reason outward: state the question, then what would change your mind.',
].join('\n');

/** The body of the old pointer adapter. */
const POINTER = [
  '# Reason (Claude Code)',
  '',
  'Read and follow `.agent/skills/cognition/reason/SKILL-CANONICAL.md`.',
].join('\n');

/** An adapter file's frontmatter, as the generator writes it. */
const frontmatter = (name: string): string =>
  ['---', `name: ${name}`, 'description: What the skill is for.', '---', ''].join('\n');

/** A whole adapter file of the old pointer form, and one that carries the skill's text. */
const pointerFile = (name: string): string => `${frontmatter(name)}\n${POINTER}\n`;
const bodyFile = (name: string): string => `${frontmatter(name)}\n${BODY}\n`;

/** A file as the read tool returns it: each line numbered. */
const numbered = (text: string): string =>
  text
    .split('\n')
    .map((line, index) => `${String(index + 1).padStart(6)}\t${line}`)
    .join('\n');

const CLAUDE_ADAPTER = '/work/primary/.claude/skills/ex-reason/SKILL.md';
const CROSS_TOOL_ADAPTER = '/work/primary/.agents/skills/ex-reason/SKILL.md';

async function* stream(lines: readonly string[]): AsyncIterable<string> {
  yield* lines;
}

const scan = (entries: readonly unknown[]): Promise<SessionScan> =>
  scanSessionRecord(
    { population, session: SESSION, subagentRecord: false },
    stream(entries.map((entry) => JSON.stringify(entry))),
  );

/** The time, user and `text_read` of each ask and call a scan found. */
const textRead = (scanned: SessionScan): readonly (readonly unknown[])[] =>
  scanned.events
    .filter((event) => event.how !== 'read' && event.how !== 'shell')
    .map((event) => [event.at, event.by, event.text_read]);

describe('scanSessionRecord: text the platform delivered', () => {
  it('holds for an ask and a call when the platform delivered the skill’s text, with no file read', async () => {
    const scanned = await scan([
      owner(1, typedCommand('ex-reason')),
      assistant(2, call('t1', 'ex-reason')),
      skillDelivered(3, loadedSkillText('ex-reason', BODY)),
    ]);

    expect(textRead(scanned)).toEqual([
      [at(1), 'owner', true],
      [at(2), 'agent', true],
    ]);
    expect(scanned.events.map((event) => event.how)).toEqual(['command', 'call']);
  });

  it.each([
    { what: 'the pointer alone', text: loadedSkillText('ex-reason', POINTER) },
    {
      what: 'the pointer and the owner’s arguments',
      text: loadedSkillText('ex-reason', POINTER, 'weigh the two designs\nand say which'),
    },
    { what: 'a heading and nothing else', text: loadedSkillText('ex-reason', '# Reason') },
    { what: 'nothing', text: loadedSkillText('ex-reason', '') },
  ])('does not hold when what was delivered is $what', async ({ text }) => {
    const scanned = await scan([
      owner(1, typedCommand('ex-reason')),
      assistant(2, call('t1', 'ex-reason')),
      skillDelivered(3, text),
    ]);

    expect(textRead(scanned)).toEqual([
      [at(1), 'owner', false],
      [at(2), 'agent', false],
    ]);
  });

  it('holds when the delivered text carries the skill’s text and the owner’s arguments', async () => {
    const scanned = await scan([
      owner(1, typedCommand('ex-reason', 'weigh the two designs')),
      skillDelivered(2, loadedSkillText('ex-reason', BODY, 'weigh the two designs')),
    ]);

    expect(textRead(scanned)).toEqual([[at(1), 'owner', true]]);
  });

  it('is delivered per skill: text delivered for one skill serves no other', async () => {
    const scanned = await scan([
      owner(1, 'use /ex-reason and /ex-plan'),
      skillDelivered(2, loadedSkillText('ex-plan', BODY)),
    ]);

    expect(scanned.events.map((event) => [event.skill, event.text_read])).toEqual([
      ['reason', false],
      ['plan', true],
    ]);
  });

  it('reads nothing from text delivered for a skill that is not this estate’s', async () => {
    const scanned = await scan([
      owner(1, typedCommand('ex-reason')),
      skillDelivered(2, loadedSkillText('reason', BODY)),
      skillDelivered(3, loadedSkillText('ex-retired', BODY)),
    ]);

    expect(textRead(scanned)).toEqual([[at(1), 'owner', false]]);
    expect(scanned.notSkillsNow).toEqual(new Map());
  });

  it('does not outlast a compaction', async () => {
    const scanned = await scan([
      skillDelivered(1, loadedSkillText('ex-reason', BODY)),
      compaction(2),
      owner(3, typedCommand('ex-reason')),
    ]);

    expect(textRead(scanned)).toEqual([[at(3), 'owner', false]]);
  });

  it('holds after a compaction when the platform hands the loaded skill’s text back', async () => {
    const scanned = await scan([
      compaction(1),
      skillsReattached(
        2,
        { name: 'ex-plan', content: loadedSkillText('ex-plan', POINTER) },
        { name: 'ex-reason', content: loadedSkillText('ex-reason', BODY) },
      ),
      owner(3, 'use /ex-reason and /ex-plan'),
    ]);

    expect(scanned.events.map((event) => [event.skill, event.text_read])).toEqual([
      ['reason', true],
      ['plan', false],
    ]);
  });

  it('is not served by text delivered to a sub-agent', async () => {
    const scanned = await scan([
      owner(1, typedCommand('ex-reason')),
      skillDelivered(2, loadedSkillText('ex-reason', BODY), 'subagent'),
    ]);

    expect(textRead(scanned)).toEqual([[at(1), 'owner', false]]);
  });

  it('is not an owner prompt: a delivery names no skill and counts as no prompt', async () => {
    const scanned = await scan([skillDelivered(1, loadedSkillText('ex-reason', BODY))]);

    expect([scanned.events, scanned.ownerPrompts]).toEqual([[], 0]);
  });
});

describe('scanSessionRecord: a read of an adapter file', () => {
  it.each([CLAUDE_ADAPTER, CROSS_TOOL_ADAPTER])(
    'is a read line and no read of the text when %s returned the old pointer',
    async (adapter) => {
      const scanned = await scan([
        owner(1, typedCommand('ex-reason')),
        assistant(2, read('t1', adapter)),
        toolResult(3, 't1', numbered(pointerFile('ex-reason'))),
      ]);

      expect(scanned.events.map((event) => [event.how, event.text_read])).toEqual([
        ['command', false],
        ['read', undefined],
      ]);
    },
  );

  it.each([CLAUDE_ADAPTER, CROSS_TOOL_ADAPTER])(
    'is a read of the text when %s returned the skill’s text',
    async (adapter) => {
      const scanned = await scan([
        owner(1, typedCommand('ex-reason')),
        assistant(2, read('t1', adapter)),
        toolResult(3, 't1', numbered(bodyFile('ex-reason'))),
      ]);

      expect(scanned.events.map((event) => [event.how, event.text_read])).toEqual([
        ['command', true],
        ['read', undefined],
      ]);
    },
  );

  it('is no read of the text when the read failed, or the record holds no result for it', async () => {
    const scanned = await scan([
      owner(1, typedCommand('ex-reason')),
      assistant(2, read('t1', CLAUDE_ADAPTER)),
      toolResult(3, 't1', 'File does not exist. It may have been moved.', 'failed'),
      assistant(4, read('t2', CLAUDE_ADAPTER)),
    ]);

    expect(textRead(scanned)).toEqual([[at(1), 'owner', false]]);
  });

  it('is decided the same way for a shell command that prints the adapter', async () => {
    const scanned = await scan([
      owner(1, 'use /ex-reason and /ex-plan'),
      assistant(2, shell('t1', `cat ${CLAUDE_ADAPTER}`)),
      toolResult(3, 't1', pointerFile('ex-reason')),
      assistant(4, shell('t2', 'cat .agents/skills/ex-plan/SKILL.md')),
      toolResult(5, 't2', bodyFile('ex-plan')),
    ]);

    expect(
      scanned.events.filter((event) => event.by === 'owner').map((e) => [e.skill, e.text_read]),
    ).toEqual([
      ['reason', false],
      ['plan', true],
    ]);
  });

  it.each([
    {
      what: 'two pointer files',
      printed: pointerFile('ex-reason') + pointerFile('ex-plan'),
      held: [false, false],
    },
    {
      what: 'a pointer file and then a file that carries its skill’s text',
      printed: pointerFile('ex-reason') + bodyFile('ex-plan'),
      held: [false, true],
    },
    {
      what: 'a file that carries its skill’s text and then a pointer file',
      printed: bodyFile('ex-reason') + pointerFile('ex-plan'),
      held: [true, false],
    },
  ])('judges each file on its own when one command prints $what', async ({ printed, held }) => {
    const scanned = await scan([
      owner(1, 'use /ex-reason and /ex-plan'),
      assistant(2, shell('t1', `cat ${CLAUDE_ADAPTER} .claude/skills/ex-plan/SKILL.md`)),
      toolResult(3, 't1', printed),
    ]);

    expect(scanned.events.filter((e) => e.by === 'owner').map((e) => e.text_read)).toEqual(held);
  });

  it.each([
    {
      what: 'another command’s output after the file',
      result: `${pointerFile('ex-reason')}On branch main\nnothing to commit, working tree clean\n`,
    },
    {
      what: 'another command’s output before the file',
      result: `On branch main\nnothing to commit\n${pointerFile('ex-reason')}`,
    },
    {
      what: 'a note the platform added below the file',
      result: `${numbered(pointerFile('ex-reason'))}\n<system-reminder>\nKeep going.\n</system-reminder>`,
    },
    {
      what: 'the end of the file alone, with another command’s output',
      result: `${POINTER}\nOn branch main\n`,
    },
    {
      what: 'another command’s output, then the end of the file alone',
      result: `On branch main\n${POINTER}\n`,
    },
  ])('leaves a pointer no read of the text when the result holds $what', async ({ result }) => {
    const scanned = await scan([
      owner(1, typedCommand('ex-reason')),
      assistant(2, shell('t1', `cat ${CLAUDE_ADAPTER}`)),
      toolResult(3, 't1', result),
    ]);

    expect(textRead(scanned)).toEqual([[at(1), 'owner', false]]);
  });

  it('holds for a file that carries its skill’s text when another command’s output follows it', async () => {
    const scanned = await scan([
      owner(1, typedCommand('ex-reason')),
      assistant(2, shell('t1', `cat ${CLAUDE_ADAPTER} && git status`)),
      toolResult(3, 't1', `${bodyFile('ex-reason')}On branch main\n`),
    ]);

    expect(textRead(scanned)).toEqual([[at(1), 'owner', true]]);
  });

  it('holds for part of a file that opens on a rule line and carries the skill’s text', async () => {
    const part = ['---', '', '## Steps', '', 'State the question first.'].join('\n');
    const scanned = await scan([
      owner(1, typedCommand('ex-reason')),
      assistant(2, read('t1', CLAUDE_ADAPTER)),
      toolResult(3, 't1', numbered(part)),
    ]);

    expect(textRead(scanned)).toEqual([[at(1), 'owner', true]]);
  });

  it('is not held over a compaction: a result that arrives after one serves nothing', async () => {
    const scanned = await scan([
      assistant(1, read('t1', CLAUDE_ADAPTER)),
      compaction(2),
      toolResult(3, 't1', numbered(bodyFile('ex-reason'))),
      owner(4, typedCommand('ex-reason')),
    ]);

    expect(textRead(scanned)).toEqual([[at(4), 'owner', false]]);
  });

  it('leaves a read of the canonical file a read of the text, with no result needed', async () => {
    const scanned = await scan([
      owner(1, typedCommand('ex-reason')),
      assistant(2, read('t1', '/work/primary/.agent/skills/cognition/reason/SKILL-CANONICAL.md')),
    ]);

    expect(textRead(scanned)).toEqual([[at(1), 'owner', true]]);
  });
});
