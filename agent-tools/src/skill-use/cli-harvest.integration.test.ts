/**
 * `skill-use harvest` end to end over in-memory seams: session records in,
 * use logs out. Each test proves what the sink was asked to write, the exit
 * code, or what the run printed.
 */
import { describe, expect, it } from 'vitest';

import type { UseLine } from './log-line.js';
import {
  neverResolved,
  REASON_TEXT,
  RECORD_A,
  RECORD_B,
  run,
  SESSION_A,
  standardFiles,
} from './test-helpers/cli-fixtures.js';
import {
  CANONICAL_TEXT,
  estateFiles,
  harness,
  HOME,
  logFileOf,
  PRIMARY_PROJECT,
  PROJECTS,
  REPO,
} from './test-helpers/in-memory-seams.js';
import {
  assistant,
  at,
  call,
  launchedIn,
  owner,
  read,
  recordOf,
  sidechain,
  typedCommand,
} from './test-helpers/record-entries.js';

const REASON_LOG = logFileOf('cognition/reason');
const PLAN_LOG = logFileOf('planning/plan');
const REASON_LOG_REL = '.agent/skills/cognition/reason/logs/use.jsonl';
const PLAN_LOG_REL = '.agent/skills/planning/plan/logs/use.jsonl';

/** Everything a run printed. */
const outputOf = (result: { readonly stdout: string; readonly stderr: string }): string =>
  result.stdout + result.stderr;

/** A log's text: each literal line below is written with its keys in the log's order. */
const logOf = (...lines: readonly UseLine[]): string =>
  lines.map((line) => `${JSON.stringify(line)}\n`).join('');

const reasonAsk: UseLine = {
  at: at(1),
  session: 'aaaaaaaa',
  by: 'owner',
  how: 'command',
  skill: 'reason',
  when: 'first',
  text_read: true,
};

const EXPECTED_REASON_LOG = logOf(
  reasonAsk,
  {
    at: at(2),
    session: 'aaaaaaaa',
    by: 'agent',
    how: 'call',
    skill: 'reason',
    prompted: true,
    text_read: true,
  },
  { at: at(3), session: 'aaaaaaaa', by: 'agent', how: 'read', skill: 'reason', authoring: true },
  { at: at(4), session: 'aaaaaaaa', by: 'subagent', how: 'read', skill: 'reason', authoring: true },
);

const EXPECTED_PLAN_LOG = logOf(
  {
    at: at(1),
    session: 'aaaaaaaa',
    by: 'owner',
    how: 'mention',
    skill: 'plan',
    when: 'first',
    text_read: false,
  },
  { at: at(6), session: 'bbbbbbbb', by: 'agent', how: 'shell', skill: 'plan', authoring: false },
);

describe('skill-use harvest: what it writes', () => {
  it("writes each skill's lines to that skill's log in the primary checkout, from every folder of the repository's records", async () => {
    const made = harness(standardFiles());

    const result = await run(made, ['harvest']);

    expect(result.exitCode).toBe(0);
    expect(made.writes).toEqual([
      { path: PLAN_LOG, text: EXPECTED_PLAN_LOG },
      { path: REASON_LOG, text: EXPECTED_REASON_LOG },
    ]);
  });

  it('says what it read and what it wrote, in counts', async () => {
    const result = await run(harness(standardFiles()), ['harvest']);

    expect(result.stdout.split('\n')).toEqual([
      'skill-use harvest',
      'project folders read: 2',
      'sessions scanned: 2 (2 with an owner prompt)',
      'sessions passed over, launched outside the primary checkout: 1',
      'sub-agent records scanned: 1',
      'owner prompts seen: 2 (2 typed lines)',
      'compaction boundaries: 0',
      'events found: 6',
      'lines added: 6, corrected: 0, removed: 0',
      'log files written: 2',
      '  plan: 2 added, 0 corrected, 0 removed',
      '  reason: 4 added, 0 corrected, 0 removed',
      'names met that are not skills now: 1 (1 occurrence)',
      '',
    ]);
  });

  it.each([[['harvest']], [['harvest', '--dry-run']], [['harvest', '--json']]])(
    "prints no project folder's name, no path under the home directory or the checkout, and no prompt text: %j",
    async (argv) => {
      const result = await run(harness(standardFiles()), argv);

      expect(result.exitCode).toBe(0);
      expect(outputOf(result)).not.toContain(HOME);
      expect(outputOf(result)).not.toContain('-work-primary');
      expect(outputOf(result)).not.toContain(REPO);
      expect(outputOf(result)).not.toContain('no skill is named here');
      expect(outputOf(result)).not.toContain('and then');
    },
  );

  it.each([[['harvest']], [['harvest', '--dry-run']], [['harvest', '--json']]])(
    'counts the names that are no skill now and prints none of them, whatever text they hold: %j',
    async (argv) => {
      const hostile = 'ex-gone\n/fake-home/private/notes.md';
      const record = recordOf(
        owner(1, typedCommand(hostile, 'see /ex-typo and /ex-reason'), 'p-1'),
        assistant(2, call('t1', hostile), call('t2', 'ex-also-gone')),
      );

      const result = await run(harness([...estateFiles(), [RECORD_A, record]]), argv);

      expect(result.exitCode).toBe(0);
      expect(outputOf(result)).not.toContain('gone');
      expect(outputOf(result)).not.toContain('typo');
      expect(outputOf(result)).not.toContain('private');
      expect(outputOf(result)).toMatch(/3 \(4 occurrences\)|"names": 3,\s+"occurrences": 4/u);
    },
  );

  it('counts one typed line in the singular', async () => {
    const oneLine = recordOf(owner(1, typedCommand('ex-reason'), 'p-1'));

    const result = await run(harness([...estateFiles(), [RECORD_A, oneLine]]), ['harvest']);

    expect(result.stdout).toContain('owner prompts seen: 1 (1 typed line)\n');
  });

  it('writes nothing when run again straight away', async () => {
    const made = harness(standardFiles());
    await run(made, ['harvest']);

    const second = await run(made, ['harvest']);

    expect(made.writes).toHaveLength(2);
    expect(second.exitCode).toBe(0);
    expect(second.stdout).toContain('lines added: 0, corrected: 0, removed: 0');
    expect(second.stdout).toContain('log files written: 0');
  });

  it('corrects a session harvested while its last window was open, once the read arrives', async () => {
    const openWindow = recordOf(owner(1, typedCommand('ex-reason'), 'p-1'));
    const made = harness([...estateFiles(), [RECORD_A, openWindow]]);
    await run(made, ['harvest']);
    const harvestedOpen = made.files.get(REASON_LOG);
    made.files.set(RECORD_A, openWindow + recordOf(assistant(2, read('t1', REASON_TEXT))));

    const later = await run(made, ['harvest']);

    expect(harvestedOpen).toBe(logOf({ ...reasonAsk, text_read: false }));
    expect(made.files.get(REASON_LOG)).toBe(
      logOf(reasonAsk, {
        at: at(2),
        session: 'aaaaaaaa',
        by: 'agent',
        how: 'read',
        skill: 'reason',
        authoring: false,
      }),
    );
    expect(later.stdout).toContain('lines added: 1, corrected: 1, removed: 0');
  });

  it('keeps the lines of a session whose record is no longer there', async () => {
    const made = harness(standardFiles());
    await run(made, ['harvest']);
    made.files.delete(RECORD_B);

    const second = await run(made, ['harvest']);

    expect(second.exitCode).toBe(0);
    expect(made.files.get(PLAN_LOG)).toBe(EXPECTED_PLAN_LOG);
    expect(made.writes).toHaveLength(2);
  });

  it('keeps a line it does not recognise, first in the log, and says how many it kept', async () => {
    const note = '{"at":"2026-11-20T10:00:09.000Z","session":"aaaaaaaa","how":"note","text":"x"}';
    const made = harness([...standardFiles(), [REASON_LOG, `${note}\n`]]);

    const result = await run(made, ['harvest']);

    expect(made.files.get(REASON_LOG)).toBe(`${note}\n${EXPECTED_REASON_LOG}`);
    expect(result.stdout).toContain('lines kept that were not read: 1');
  });

  it('writes nothing on a dry run, and prints the use found skill by skill', async () => {
    const made = harness(standardFiles(), { writeFailure: 'EACCES' });

    const result = await run(made, ['harvest', '--dry-run']);

    expect(result.exitCode).toBe(0);
    expect([made.writes, made.held]).toEqual([[], []]);
    expect(result.stdout).toContain('skill-use harvest (dry run: nothing written)');
    expect(result.stdout).toContain('log files that would be written: 2');
    expect(result.stdout.split('\n').map((line) => line.trim().split(/\s{2,}/u))).toEqual(
      expect.arrayContaining([
        ['plan', '1', '1', '0', '0', '0', '0', '1', '0'],
        ['reason', '1', '0', '0', '0', '1', '1', '0', '1'],
      ]),
    );
  });

  it('prints the summary as JSON when asked', async () => {
    const result = await run(harness(standardFiles()), ['harvest', '--dry-run', '--json']);

    const summary: unknown = JSON.parse(result.stdout);
    expect(summary).toMatchObject({
      dryRun: true,
      projectFolders: 2,
      sessions: 2,
      sessionsWithOwnerPrompt: 2,
      subagentRecords: 1,
      ownerPrompts: 2,
      ownerLines: 2,
      compactions: 0,
      events: 6,
      added: 6,
      corrected: 0,
      removed: 0,
      logsChanged: 2,
      skills: [
        {
          skill: 'plan',
          found: 2,
          added: 2,
          counts: { ownerAsks: 1, ownerAsksTextNotRead: 1 },
        },
        {
          skill: 'reason',
          found: 4,
          added: 4,
          counts: { ownerAsks: 1, callsPrompted: 1 },
        },
      ],
      sessionsElsewhere: 1,
      sessionsPassedOver: 0,
      notSkillsNow: { names: 1, occurrences: 1 },
    });
  });
});

/** The line a session's typed `/ex-plan`, its only entry, yields. */
const planAsk = (session: string): UseLine => ({
  at: at(1),
  session,
  by: 'owner',
  how: 'command',
  skill: 'plan',
  when: 'first',
  text_read: false,
});

/** A sub-agent's record, launched in a directory, that reads the `reason` skill's text. */
const subagentUse = (cwd: string): string =>
  recordOf(launchedIn(cwd), sidechain(2, read('s1', REASON_TEXT)));

describe('skill-use harvest: which sessions it reads', () => {
  const ask = recordOf(owner(1, typedCommand('ex-plan')));

  it('passes over a session launched in a sibling directory whose folder is named like a worktree, and counts it', async () => {
    const made = harness([
      ...estateFiles(),
      [RECORD_A, ask],
      [
        `${PROJECTS}/-work-primary-fork/eeeeeeee-5.jsonl`,
        recordOf(launchedIn('/work/primary-fork'), owner(2, typedCommand('ex-reason'))),
      ],
      [
        `${PROJECTS}/-work-primary-bak/ffffffff-6.jsonl`,
        recordOf(launchedIn('/work/primary.bak'), owner(3, typedCommand('ex-reason'))),
      ],
    ]);

    const result = await run(made, ['harvest']);

    expect(made.writes).toEqual([{ path: PLAN_LOG, text: logOf(planAsk('aaaaaaaa')) }]);
    expect(result.stdout).toContain('project folders read: 1\n');
    expect(result.stdout).toContain(
      'sessions passed over, launched outside the primary checkout: 2\n',
    );
  });

  it('keeps, whole, a session launched in the checkout that later worked elsewhere', async () => {
    const moved = recordOf(
      launchedIn('/work/primary/.claude/worktrees/lane'),
      launchedIn('/work/elsewhere'),
      owner(1, typedCommand('ex-plan')),
    );

    const made = harness([...estateFiles(), [RECORD_A, moved]]);
    await run(made, ['harvest']);

    expect(made.writes).toEqual([{ path: PLAN_LOG, text: logOf(planAsk('aaaaaaaa')) }]);
  });

  it('passes over, and counts, a session whose record names no working directory and one whose name is no session id', async () => {
    const unplaced = recordOf({
      type: 'user',
      timestamp: at(1),
      origin: { kind: 'human' },
      message: { content: typedCommand('ex-reason') },
    });
    const made = harness([
      ...estateFiles(),
      [RECORD_A, ask],
      [`${PRIMARY_PROJECT}/bbbbbbbb-2.jsonl`, unplaced],
      [`${PRIMARY_PROJECT}/notes.jsonl`, ask],
    ]);

    const result = await run(made, ['harvest']);

    expect(made.writes).toEqual([{ path: PLAN_LOG, text: logOf(planAsk('aaaaaaaa')) }]);
    expect(result.stdout).toContain(
      'sessions passed over, naming no working directory or no session id: 2\n',
    );
  });

  it("places a session that has only sub-agent records by its first sub-agent record's directory", async () => {
    const made = harness([
      ...estateFiles(),
      [`${PRIMARY_PROJECT}/${SESSION_A}/subagents/agent-1.jsonl`, subagentUse('/work/primary')],
      [`${PRIMARY_PROJECT}/bbbbbbbb-2/subagents/agent-1.jsonl`, subagentUse('/work/elsewhere')],
    ]);

    await run(made, ['harvest']);

    expect(made.writes).toEqual([
      {
        path: REASON_LOG,
        text: logOf({
          at: at(2),
          session: 'aaaaaaaa',
          by: 'subagent',
          how: 'read',
          skill: 'reason',
          authoring: false,
        }),
      },
    ]);
  });
});

describe('skill-use harvest: what a later run replaces', () => {
  it("keeps a session's owner and agent lines, and replaces its sub-agent lines, when only its sub-agent records are still there", async () => {
    const made = harness(standardFiles());
    await run(made, ['harvest']);
    made.files.delete(RECORD_A);
    made.files.set(
      `${PRIMARY_PROJECT}/${SESSION_A}/subagents/agent-1.jsonl`,
      recordOf(sidechain(9, read('s9', REASON_TEXT))),
    );

    const second = await run(made, ['harvest']);

    expect(second.exitCode).toBe(0);
    expect(made.files.get(PLAN_LOG)).toBe(EXPECTED_PLAN_LOG);
    expect(made.files.get(REASON_LOG)).toBe(
      logOf(
        reasonAsk,
        {
          at: at(2),
          session: 'aaaaaaaa',
          by: 'agent',
          how: 'call',
          skill: 'reason',
          prompted: true,
          text_read: true,
        },
        {
          at: at(3),
          session: 'aaaaaaaa',
          by: 'agent',
          how: 'read',
          skill: 'reason',
          authoring: true,
        },
        {
          at: at(9),
          session: 'aaaaaaaa',
          by: 'subagent',
          how: 'read',
          skill: 'reason',
          authoring: false,
        },
      ),
    );
  });

  it("rebuilds a moved skill's lines where the skill is now, and takes them out of the log it left behind", async () => {
    const unscanned =
      '{"at":"2026-11-01T09:00:00.000Z","session":"99999999","by":"agent","how":"read","skill":"reason","authoring":false}';
    const made = harness(standardFiles());
    await run(made, ['harvest']);
    made.files.set(REASON_LOG, `${unscanned}\n${EXPECTED_REASON_LOG}`);
    made.files.delete(`${REPO}/.agent/skills/cognition/reason/SKILL-CANONICAL.md`);
    made.files.set(`${REPO}/.agent/skills/thinking/reason/SKILL-CANONICAL.md`, CANONICAL_TEXT);

    const second = await run(made, ['harvest']);

    expect(second.exitCode).toBe(0);
    expect(made.files.get(logFileOf('thinking/reason'))).toBe(EXPECTED_REASON_LOG);
    expect(made.files.get(REASON_LOG)).toBe(`${unscanned}\n`);
    expect(second.stdout).toContain(
      'lines taken out of logs with no skill, rebuilt where the skill is now: 4\n',
    );
  });

  it('leaves an old log empty when every line in it was rebuilt', async () => {
    const made = harness(standardFiles());
    await run(made, ['harvest']);
    made.files.delete(`${REPO}/.agent/skills/cognition/reason/SKILL-CANONICAL.md`);
    made.files.set(`${REPO}/.agent/skills/thinking/reason/SKILL-CANONICAL.md`, CANONICAL_TEXT);

    await run(made, ['harvest']);
    const third = await run(made, ['harvest']);

    expect(made.files.get(REASON_LOG)).toBe('');
    expect(third.stdout).toContain('log files written: 0');
  });

  it('holds the logs it leaves unchanged private, and holds none on a dry run', async () => {
    const made = harness(standardFiles());
    await run(made, ['harvest']);
    await run(made, ['harvest', '--dry-run']);
    const heldBefore = [...made.held];

    await run(made, ['harvest']);

    expect(heldBefore).toEqual([]);
    expect(made.held).toEqual([PLAN_LOG, REASON_LOG]);
  });
});

describe('skill-use harvest: where it reads and writes', () => {
  it('reads the session records from the directory named, when one is named', async () => {
    const elsewhere = '/elsewhere/records';
    const made = harness([
      ...estateFiles(),
      [`${elsewhere}/-work-primary/aaaaaaaa-1.jsonl`, recordOf(owner(1, typedCommand('ex-plan')))],
    ]);

    const result = await run(made, ['harvest', '--projects-dir', elsewhere], { env: {} });

    expect(result.exitCode).toBe(0);
    expect(made.writes.map((write) => write.path)).toEqual([PLAN_LOG]);
  });

  it('takes the repository root named, and does not ask git for one', async () => {
    const made = harness(standardFiles());

    const result = await run(made, ['harvest', '--repo-root', REPO], {
      resolvePrimaryCheckout: neverResolved,
    });

    expect(result.exitCode).toBe(0);
    expect(made.writes.map((write) => write.path)).toEqual([PLAN_LOG, REASON_LOG]);
  });
});

describe('skill-use harvest: what it refuses', () => {
  it('writes nothing when git does not ignore one of the logs, and says which and why', async () => {
    const made = harness(standardFiles(), { notIgnored: [REASON_LOG_REL] });

    const result = await run(made, ['harvest']);

    expect(result.exitCode).toBe(1);
    expect(made.writes).toEqual([]);
    expect(result.stderr).toContain(REASON_LOG_REL);
    expect(result.stderr).toContain('git does not ignore it');
    expect(result.stderr).toContain('nothing was written');
  });

  it('writes nothing when git does not ignore the log a moved skill left behind', async () => {
    const stood = logOf(reasonAsk);
    const made = harness(
      [
        ...standardFiles().filter(
          ([path]) => !path.endsWith('cognition/reason/SKILL-CANONICAL.md'),
        ),
        [`${REPO}/.agent/skills/thinking/reason/SKILL-CANONICAL.md`, CANONICAL_TEXT],
        [REASON_LOG, stood],
      ],
      { notIgnored: [REASON_LOG_REL] },
    );

    const result = await run(made, ['harvest']);

    expect([result.exitCode, made.writes]).toEqual([1, []]);
    expect(result.stderr).toContain(REASON_LOG_REL);
  });

  it('refuses a dry run the same way, since the run it rehearses would be refused', async () => {
    const made = harness(standardFiles(), { notIgnored: [PLAN_LOG_REL] });

    const result = await run(made, ['harvest', '--dry-run']);

    expect([result.exitCode, made.writes]).toEqual([1, []]);
    expect(result.stderr).toContain(PLAN_LOG_REL);
  });

  it('fails when the session-records directory does not exist', async () => {
    const result = await run(harness(estateFiles()), ['harvest']);

    expect(result.exitCode).toBe(1);
    expect(result.stderr).toContain('session-records directory does not exist');
    expect(outputOf(result)).not.toContain(HOME);
  });

  it('fails when no session of this repository is on record', async () => {
    const made = harness([
      ...estateFiles(),
      [`${PROJECTS}/-work-other/dddddddd-4.jsonl`, recordOf(owner(1, typedCommand('ex-plan')))],
    ]);

    const result = await run(made, ['harvest']);

    expect([result.exitCode, made.writes]).toEqual([1, []]);
    expect(result.stderr).toContain('no session record of this repository was found');
  });

  it('fails, plainly, when sessions were scanned and no use of any skill was found', async () => {
    const made = harness([
      ...estateFiles(),
      [
        RECORD_A,
        recordOf(
          owner(1, 'nothing about skills'),
          assistant(2, read('t1', '/work/primary/README.md')),
        ),
      ],
    ]);

    const result = await run(made, ['harvest']);

    expect([result.exitCode, made.writes]).toEqual([1, []]);
    expect(result.stderr).toContain(
      '1 session record was scanned and no use of any skill was found',
    );
  });

  it('writes nothing when a record cannot be read, leaves the logs as they stood, and prints no path', async () => {
    const stood = logOf({ ...reasonAsk, text_read: false });
    const made = harness([...standardFiles(), [REASON_LOG, stood]]);
    made.unreadable.add(RECORD_B);

    const result = await run(made, ['harvest']);

    expect(result.exitCode).toBe(1);
    expect(made.writes).toEqual([]);
    expect(made.files.get(REASON_LOG)).toBe(stood);
    expect(result.stderr).toContain('EIO');
    expect(result.stderr).toContain('nothing was written');
    expect(outputOf(result)).not.toContain(PROJECTS);
    expect(outputOf(result)).not.toContain(REPO);
  });

  it('names the log and the code when a write fails, and how far it got', async () => {
    const made = harness(standardFiles(), { writeFailure: 'EACCES' });

    const result = await run(made, ['harvest']);

    expect(result.exitCode).toBe(1);
    expect(made.writes).toHaveLength(1);
    expect(result.stderr).toContain(`${PLAN_LOG_REL} (EACCES)`);
    expect(result.stderr).toContain('0 of 2 log files were written');
    expect(outputOf(result)).not.toContain(REPO);
  });

  it('fails when the estate does not say which prefix its skills carry', async () => {
    const made = harness(standardFiles());
    made.files.delete(`${REPO}/.agent/family/host.json`);

    const result = await run(made, ['harvest']);

    expect([result.exitCode, made.writes]).toEqual([1, []]);
    expect(result.stderr).toContain('.agent/family/host.json');
    expect(outputOf(result)).not.toContain(REPO);
  });

  it('fails when two skills share a name, since a log is kept by name, and prints no path', async () => {
    const made = harness([
      ...standardFiles(),
      [`${REPO}/.agent/skills/thinking/reason/SKILL-CANONICAL.md`, CANONICAL_TEXT],
    ]);

    const result = await run(made, ['harvest']);

    expect([result.exitCode, made.writes]).toEqual([1, []]);
    expect(result.stderr).toContain('more than one skill is named reason');
    expect(outputOf(result)).not.toContain(REPO);
  });

  it('fails when the checkout holds no skill, and prints no path', async () => {
    const made = harness(standardFiles().filter(([path]) => !path.endsWith('/SKILL-CANONICAL.md')));

    const result = await run(made, ['harvest']);

    expect([result.exitCode, made.writes]).toEqual([1, []]);
    expect(result.stderr).toContain('no skill was found under .agent/skills');
    expect(outputOf(result)).not.toContain(REPO);
  });

  it('fails when git cannot name the primary checkout, without a path', async () => {
    const result = await run(harness(standardFiles()), ['harvest'], {
      resolvePrimaryCheckout: neverResolved,
    });

    expect(result.exitCode).toBe(1);
    expect(result.stderr).toContain('cannot resolve the primary checkout');
    expect(outputOf(result)).not.toContain(REPO);
  });

  it('refuses to guess the session-records directory when there is no home', async () => {
    const result = await run(harness(standardFiles()), ['harvest'], { env: {} });

    expect(result.exitCode).toBe(2);
    expect(result.stderr).toContain('--projects-dir');
  });
});
