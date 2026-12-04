/**
 * What the use logs say, skill by skill. Each test builds a report from
 * literal log texts and proves its rows, its scope and what it could not
 * read.
 */
import { describe, expect, it } from 'vitest';

import type { UseLine } from './log-line.js';
import { buildUseReport } from './report.js';
import { countUse, type UseCounts } from './use-counts.js';

const at = (day: number, n = 0): string =>
  `2026-11-${String(day).padStart(2, '0')}T10:00:${String(n).padStart(2, '0')}.000Z`;

const line = (fields: Partial<UseLine>): UseLine => ({
  at: at(20),
  session: 'aaaaaaaa',
  by: 'agent',
  how: 'read',
  skill: 'reason',
  ...fields,
});

const ask = (fields: Partial<UseLine> = {}): UseLine =>
  line({ by: 'owner', how: 'command', when: 'first', text_read: true, ...fields });

/** A log's text: each literal line is built with its keys in the log's order. */
const logOf = (...lines: readonly UseLine[]): string =>
  lines.map((written) => `${JSON.stringify(written)}\n`).join('');

const NOTHING: UseCounts = {
  ownerAsks: 0,
  ownerAsksTextNotRead: 0,
  ownerAsksLater: 0,
  callsUnprompted: 0,
  callsPrompted: 0,
  agentReads: 0,
  agentShell: 0,
  subagentLines: 0,
};

describe('countUse', () => {
  it('counts owner asks, by command and by mention, and of those the ones whose text was not read and the ones asked later', () => {
    const counts = countUse([
      ask(),
      ask({ how: 'mention', when: 'later', text_read: false }),
      ask({ when: 'after-compaction', text_read: false }),
      ask({ when: 'later' }),
    ]);

    expect(counts).toEqual({
      ...NOTHING,
      ownerAsks: 4,
      ownerAsksTextNotRead: 2,
      ownerAsksLater: 2,
    });
  });

  it('counts agent calls by whether the owner prompted them, and agent reads and shell lines', () => {
    const counts = countUse([
      line({ how: 'call', prompted: true, text_read: true }),
      line({ how: 'call', prompted: false, text_read: false }),
      line({ how: 'call', prompted: false, text_read: true }),
      line({ how: 'read', authoring: false }),
      line({ how: 'shell', authoring: true }),
      line({ how: 'shell', authoring: false }),
      line({ how: 'shell', authoring: false }),
    ]);

    expect(counts).toEqual({
      ...NOTHING,
      callsUnprompted: 2,
      callsPrompted: 1,
      agentReads: 1,
      agentShell: 3,
    });
  });

  it('counts every line of a sub-agent as a sub-agent line, whatever it did', () => {
    const counts = countUse([
      line({ by: 'subagent', how: 'call' }),
      line({ by: 'subagent', how: 'read', authoring: false }),
      line({ by: 'subagent', how: 'shell', authoring: false }),
    ]);

    expect(counts).toEqual({ ...NOTHING, subagentLines: 3 });
  });
});

describe('buildUseReport', () => {
  const logs = [
    { skill: 'reason', text: logOf(ask(), line({ how: 'read', authoring: false })) },
    { skill: 'plan', text: logOf(ask({ skill: 'plan', text_read: false })) },
    { skill: 'user-value', text: undefined },
    { skill: 'gates', text: '' },
  ];

  it('gives a row to each skill whose log holds a line, in name order, and names the skills with none', () => {
    const report = buildUseReport({ logs, retiredLogs: [], scope: {} });

    expect(report.rows).toEqual([
      { name: 'plan', counts: { ...NOTHING, ownerAsks: 1, ownerAsksTextNotRead: 1 } },
      { name: 'reason', counts: { ...NOTHING, ownerAsks: 1, agentReads: 1 } },
    ]);
    expect(report.skillsWithNoLine).toEqual(['gates', 'user-value']);
  });

  it('keeps to the session asked for, by the start of its id', () => {
    const text = logOf(
      ask({ session: 'aaaaaaaa' }),
      ask({ session: 'aaaabbbb', at: at(20, 1) }),
      ask({ session: 'bbbbbbbb', at: at(20, 2) }),
    );

    const counted = (session: string): number | undefined =>
      buildUseReport({ logs: [{ skill: 'reason', text }], retiredLogs: [], scope: { session } })
        .rows[0]?.counts.ownerAsks;

    expect([
      counted('aaaa'),
      counted('aaaaaaaa'),
      counted('aaaaaaaa-1111-2222-3333-444444444444'),
      counted('cccc'),
    ]).toEqual([2, 1, 1, undefined]);
  });

  it('keeps to the lines on or after the day asked for', () => {
    const text = logOf(ask({ at: at(19, 59) }), ask({ at: at(20) }), ask({ at: at(21) }));

    const report = buildUseReport({
      logs: [{ skill: 'reason', text }],
      retiredLogs: [],
      scope: { since: '2026-11-20' },
    });

    expect(report.rows[0]?.counts.ownerAsks).toBe(2);
  });

  it('names a skill whose lines all fall outside the scope among the skills with none', () => {
    const report = buildUseReport({ logs, retiredLogs: [], scope: { since: '2026-12-01' } });

    expect([report.rows, report.skillsWithNoLine]).toEqual([
      [],
      ['gates', 'plan', 'reason', 'user-value'],
    ]);
  });

  it('lists a log whose folder holds no skill now apart, by its folder, when it holds a line', () => {
    const report = buildUseReport({
      logs: [],
      retiredLogs: [
        { relativeDir: 'thinking/renamed-away', text: logOf(ask({ skill: 'renamed-away' })) },
        { relativeDir: 'emptied', text: '' },
      ],
      scope: {},
    });

    expect(report.logsWithNoSkill).toEqual([
      { name: 'thinking/renamed-away', counts: { ...NOTHING, ownerAsks: 1 } },
    ]);
    expect(report.rows).toEqual([]);
  });

  it("counts the lines a moved skill left in its old log in the skill's own row, each record once", () => {
    const moved = ask();
    const onlyThere = ask({ session: 'bbbbbbbb' });
    const gone = ask({ skill: 'retired' });

    const report = buildUseReport({
      logs: [
        { skill: 'reason', text: logOf(moved) },
        { skill: 'plan', text: undefined },
      ],
      currentSkills: ['plan', 'reason'],
      retiredLogs: [{ relativeDir: 'cognition/reason', text: logOf(moved, onlyThere, gone) }],
      scope: {},
    });

    expect(report.rows).toEqual([{ name: 'reason', counts: { ...NOTHING, ownerAsks: 2 } }]);
    expect(report.logsWithNoSkill).toEqual([
      { name: 'cognition/reason', counts: { ...NOTHING, ownerAsks: 1 } },
    ]);
  });

  it("keeps an old log's lines for a current skill the report was not asked about out of every row", () => {
    const report = buildUseReport({
      logs: [{ skill: 'plan', text: undefined }],
      currentSkills: ['plan', 'reason'],
      retiredLogs: [{ relativeDir: 'cognition/reason', text: logOf(ask()) }],
      scope: {},
    });

    expect([report.rows, report.logsWithNoSkill, report.skillsWithNoLine]).toEqual([
      [],
      [],
      ['plan'],
    ]);
  });

  it('counts the sessions of the lines its rows and its listed logs count, and of no other', () => {
    const retiredLogs = [
      {
        relativeDir: 'cognition/reason',
        text: logOf(
          ask({ session: 'bbbbbbbb' }),
          ask({ session: 'cccccccc', skill: 'plan' }),
          ask({ session: 'dddddddd', skill: 'retired', platform: 'codex' }),
        ),
      },
    ];
    const reason = { skill: 'reason', text: logOf(ask()) };
    const plan = { skill: 'plan', text: undefined };
    const currentSkills = ['plan', 'reason'];

    const whole = buildUseReport({ logs: [plan, reason], currentSkills, retiredLogs, scope: {} });
    const oneSkill = buildUseReport({
      logs: [reason],
      currentSkills,
      retiredLogs,
      scope: { skill: 'reason' },
    });

    expect(whole.sessions).toEqual({ claude: 3, codex: 1 });
    expect(oneSkill.sessions).toEqual({ claude: 2, codex: 0 });
    expect(oneSkill.rows).toEqual([{ name: 'reason', counts: { ...NOTHING, ownerAsks: 2 } }]);
    expect(oneSkill.logsWithNoSkill).toEqual([]);
  });

  it('counts no session for a skill with no line, whatever an old log holds for another', () => {
    const report = buildUseReport({
      logs: [{ skill: 'plan', text: undefined }],
      currentSkills: ['plan', 'reason'],
      retiredLogs: [{ relativeDir: 'cognition/reason', text: logOf(ask()) }],
      scope: { skill: 'plan' },
    });

    expect(report.sessions).toEqual({ claude: 0, codex: 0 });
  });

  it('counts the lines it does not recognise and the lines it cannot read, and reads on', () => {
    const text = [
      JSON.stringify(ask()),
      '{"at":"2026-11-20T10:00:00.000Z","session":"aaaaaaaa","how":"note","text":"x"}',
      '{"at":"2026-11-20T10:00:00.000Z","sess',
      '',
      JSON.stringify(ask({ at: at(20, 1) })),
      'not a record at all',
    ].join('\n');

    const report = buildUseReport({
      logs: [{ skill: 'reason', text }],
      retiredLogs: [{ relativeDir: 'emptied', text: '["a list"]\n' }],
      scope: { since: '2026-12-01' },
    });

    expect([report.unrecognised, report.unreadable]).toEqual([1, 3]);
  });
});
