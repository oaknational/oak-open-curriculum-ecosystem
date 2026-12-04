/**
 * `skill-use harvest`, which sessions it reads: the ones launched in a
 * checkout of the repository. Each test proves what the sink was asked to
 * write, or what the run counted.
 */
import { describe, expect, it } from 'vitest';

import type { UseLine } from './log-line.js';
import { REASON_TEXT, RECORD_A, run, SESSION_A } from './test-helpers/cli-fixtures.js';
import {
  estateFiles,
  harness,
  logFileOf,
  PRIMARY_PROJECT,
  PROJECTS,
  REPO,
} from './test-helpers/in-memory-seams.js';
import {
  at,
  edit,
  launchedIn,
  owner,
  read,
  recordOf,
  sidechain,
  typedCommand,
} from './test-helpers/record-entries.js';

const REASON_LOG = logFileOf('cognition/reason');
const PLAN_LOG = logFileOf('planning/plan');

/** A log's text: each literal line below is written with its keys in the log's order. */
const logOf = (...lines: readonly UseLine[]): string =>
  lines.map((line) => `${JSON.stringify(line)}\n`).join('');

/** The line a session's typed `/ex-plan`, its only entry, yields. */
const planAsk = (session: string): UseLine => ({
  at: at(1),
  session,
  platform: 'claude',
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

  it.each([
    ['a lane worktree beside the primary checkout', '/work/oak-lane', '-work-oak-lane'],
    [
      'a worktree whose path holds characters the vendor replaces',
      '/work/lane_one two@x',
      '-work-lane-one-two-x',
    ],
  ])('reads a session launched in %s, which git lists', async (_what, lane, folder) => {
    const made = harness([
      ...estateFiles(),
      [
        `${PROJECTS}/${folder}/aaaaaaaa-1.jsonl`,
        recordOf(launchedIn(`${lane}/packages`), owner(1, typedCommand('ex-plan'))),
      ],
    ]);

    await run(made, ['harvest'], { resolveCheckouts: () => [REPO, lane] });

    expect(made.writes).toEqual([{ path: PLAN_LOG, text: logOf(planAsk('aaaaaaaa')) }]);
  });

  it('keeps to the checkout named when git lists the worktrees of another repository', async () => {
    const made = harness([
      ...estateFiles(),
      [RECORD_A, ask],
      [
        `${PROJECTS}/-work-oak-lane/bbbbbbbb-2.jsonl`,
        recordOf(launchedIn('/work/oak-lane'), owner(1, typedCommand('ex-reason'))),
      ],
    ]);

    await run(made, ['harvest', '--repo-root', REPO], {
      resolveCheckouts: () => ['/other/primary', '/work/oak-lane'],
    });

    expect(made.writes).toEqual([{ path: PLAN_LOG, text: logOf(planAsk('aaaaaaaa')) }]);
  });

  it("leaves out a compaction helper's record, and does not count it", async () => {
    const made = harness([
      ...estateFiles(),
      [RECORD_A, ask],
      [
        `${PRIMARY_PROJECT}/${SESSION_A}/subagents/agent-acompact-1f2e.jsonl`,
        recordOf(sidechain(2, read('s1', REASON_TEXT))),
      ],
    ]);

    const result = await run(made, ['harvest']);

    expect(made.writes).toEqual([{ path: PLAN_LOG, text: logOf(planAsk('aaaaaaaa')) }]);
    expect(result.stdout).toContain('sub-agent records scanned: 0 (claude 0, codex 0)\n');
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
          platform: 'claude',
          by: 'subagent',
          how: 'read',
          skill: 'reason',
          authoring: false,
        }),
      },
    ]);
  });
});

describe('skill-use harvest: a sub-agent whose entries lie in the main record', () => {
  it('corrects its saved line when the session later edits the skill', async () => {
    const reads = sidechain(2, read('s1', REASON_TEXT));
    const made = harness([...estateFiles(), [RECORD_A, recordOf(owner(1, 'no skill'), reads)]]);
    await run(made, ['harvest']);
    const before = made.files.get(REASON_LOG);

    made.files.set(
      RECORD_A,
      recordOf(owner(1, 'no skill'), reads, sidechain(3, edit('s2', REASON_TEXT))),
    );
    const result = await run(made, ['harvest']);

    expect(before).toContain('"by":"subagent"');
    expect(before).toContain('"authoring":false');
    expect(made.files.get(REASON_LOG)).toContain('"authoring":true');
    expect(result.stdout).toContain('lines added: 0, corrected: 1, removed: 0\n');
  });
});
