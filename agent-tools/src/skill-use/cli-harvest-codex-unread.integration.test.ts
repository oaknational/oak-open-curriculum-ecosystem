/**
 * `skill-use harvest` over Codex records it cannot read whole, end to end
 * over in-memory seams: a record whose read fails, a compressed record on a
 * runtime with no zstd, and a sub-agent's record as an older Codex wrote it.
 * Every record is invented.
 */
import { describe, expect, it } from 'vitest';

import { run } from './test-helpers/cli-fixtures.js';
import {
  execCommand,
  olderSubagentThread,
  thread,
  userMessage,
} from './test-helpers/codex-lines.js';
import {
  estateFiles,
  harness,
  HOME,
  logFileOf,
  type Harness,
} from './test-helpers/in-memory-seams.js';
import { recordOf } from './test-helpers/record-entries.js';

const DAY = `${HOME}/.codex/sessions/2026/11/20`;
const REASON_LOG = logFileOf('cognition/reason');
const PLAN_LOG = logFileOf('planning/plan');

/** A Codex session started in the checkout, and two sub-agents' threads. */
const SESSION = 'c0de0001-1111-7111-8111-1111c0de0001';
const SUBAGENT = 'c0de0002-2222-7222-8222-222222222222';
const SECOND_SUBAGENT = 'c0de0004-4444-7444-8444-444444444444';
/** Another Codex session started in the checkout. */
const OTHER = 'c0de0005-5555-7555-8555-5555c0de0005';

const rollout = (id: string, suffix = ''): string =>
  `${DAY}/rollout-2026-11-20T10-00-00-${id}.jsonl${suffix}`;

const OPENS_PLAN = 'cat .agent/skills/planning/plan/SKILL-CANONICAL.md';
const OPENS_REASON = 'cat .agent/skills/cognition/reason/SKILL-CANONICAL.md';

/** A session's own record, which holds one prompt. */
const mainRecord = (id: string, prompt: string): [string, string] => [
  rollout(id),
  recordOf(thread(id), userMessage(1, prompt)),
];

/** The sub-agent's record: it opens the plan skill's text, then the reason skill's. */
const subagentRecord = (suffix = ''): [string, string] => [
  rollout(SUBAGENT, suffix),
  recordOf(
    thread(SUBAGENT, { sessionId: SESSION, source: 'subagent' }),
    execCommand(2, 's1', OPENS_PLAN),
    execCommand(3, 's2', OPENS_REASON),
  ),
];

/** Two sessions of the repository: one with a sub-agent, one alone. */
const twoSessions = (): [string, string][] => [
  ...estateFiles(),
  mainRecord(SESSION, '$ex-reason'),
  subagentRecord(),
  mainRecord(OTHER, '$ex-reason'),
];

/** The sub-agent's record read as far as its first use, where the read fails. */
function damageSubagentRecord(made: Harness): void {
  made.damaged.set(rollout(SUBAGENT), 2);
}

/** The session key of each line of a log, in order. */
const sessionsIn = (log: string | undefined): readonly unknown[] =>
  (log ?? '')
    .split('\n')
    .filter((line) => line.length > 0)
    .map((line) => /"session":"([^"]*)"/u.exec(line)?.[1]);

const outputOf = (result: { readonly stdout: string; readonly stderr: string }): string =>
  result.stdout + result.stderr;

describe('skill-use harvest: a Codex record whose read fails part-way', () => {
  it('reads the rest, counts the record and names no path', async () => {
    const made = harness(twoSessions());
    damageSubagentRecord(made);

    const result = await run(made, ['harvest']);

    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain('Codex records NOT READ, their read failed: 1\n');
    expect(result.stdout).toContain('sessions scanned: 2 (claude 0, codex 2; ');
    expect(outputOf(result)).not.toContain(HOME);
    expect(outputOf(result)).not.toContain('Z_BUF_ERROR');
  });

  it('gives the count as JSON', async () => {
    const made = harness(twoSessions());
    damageSubagentRecord(made);

    const result = await run(made, ['harvest', '--json']);

    const summary: unknown = JSON.parse(result.stdout);
    expect(summary).toMatchObject({ recordsNotRead: 1 });
  });

  it('writes none of the lines read before the failure', async () => {
    const made = harness(twoSessions());
    damageSubagentRecord(made);

    await run(made, ['harvest']);

    expect(made.writes.map((write) => write.path)).toEqual([REASON_LOG]);
    expect(made.files.get(REASON_LOG)).not.toContain('"by":"subagent"');
  });

  it("keeps every earlier line of the record's session, its own record's among them", async () => {
    const made = harness(twoSessions());
    await run(made, ['harvest']);
    const planBefore = made.files.get(PLAN_LOG);
    const reasonBefore = made.files.get(REASON_LOG);

    damageSubagentRecord(made);
    made.files.set(...mainRecord(SESSION, 'no skill is named'));
    await run(made, ['harvest']);

    expect(planBefore).toContain('"session":"c0de0001"');
    expect(made.files.get(PLAN_LOG)).toBe(planBefore);
    expect(made.files.get(REASON_LOG)).toBe(reasonBefore);
  });

  it('still replaces the lines of a session it read whole', async () => {
    const made = harness(twoSessions());
    await run(made, ['harvest']);

    damageSubagentRecord(made);
    made.files.set(...mainRecord(OTHER, 'no skill is named'));
    await run(made, ['harvest']);

    expect(sessionsIn(made.files.get(REASON_LOG))).toEqual(['c0de0001', 'c0de0001']);
  });

  it('changes nothing on a second run over the same damaged record', async () => {
    const made = harness(twoSessions());
    damageSubagentRecord(made);
    await run(made, ['harvest']);
    const written = made.writes.length;

    const result = await run(made, ['harvest']);

    expect(made.writes).toHaveLength(written);
    expect(result.stdout).toContain('lines added: 0, corrected: 0, removed: 0\n');
  });
});

describe('skill-use harvest: a Codex record whose read fails before its first line', () => {
  it('reads the rest, counts the record and names no path', async () => {
    const made = harness(twoSessions());
    made.unreadable.add(rollout(SUBAGENT));

    const result = await run(made, ['harvest']);

    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain('Codex records NOT READ, their read failed: 1\n');
    expect(made.writes.map((write) => write.path)).toEqual([REASON_LOG]);
    expect(outputOf(result)).not.toContain(HOME);
  });

  it('removes no Codex line: the record may be any session’s', async () => {
    const made = harness(twoSessions());
    await run(made, ['harvest']);
    const planBefore = made.files.get(PLAN_LOG);
    const reasonBefore = made.files.get(REASON_LOG);

    made.unreadable.add(rollout(SUBAGENT));
    made.files.set(...mainRecord(SESSION, 'no skill is named'));
    await run(made, ['harvest']);

    expect(made.files.get(PLAN_LOG)).toBe(planBefore);
    expect(made.files.get(REASON_LOG)).toBe(reasonBefore);
  });

  it('says how many records it could not read when it found no record at all', async () => {
    const made = harness([...estateFiles(), mainRecord(SESSION, '$ex-reason')]);
    made.unreadable.add(rollout(SESSION));

    const result = await run(made, ['harvest']);

    expect([result.exitCode, made.writes]).toEqual([1, []]);
    expect(result.stderr).toContain('Codex records not read, their read failed: 1');
    expect(outputOf(result)).not.toContain(HOME);
  });
});

/** A session with one sub-agent's record to read as it is and another's compressed. */
const partlyCompressedSession = (): [string, string][] => [
  ...estateFiles(),
  mainRecord(SESSION, '$ex-reason'),
  [
    rollout(SUBAGENT),
    recordOf(
      thread(SUBAGENT, { sessionId: SESSION, source: 'subagent' }),
      execCommand(2, 's1', OPENS_REASON),
    ),
  ],
  [
    rollout(SECOND_SUBAGENT, '.zst'),
    recordOf(
      thread(SECOND_SUBAGENT, { sessionId: SESSION, source: 'subagent' }),
      execCommand(3, 't1', OPENS_PLAN),
    ),
  ],
];

describe('skill-use harvest: compressed records on a runtime that cannot decompress', () => {
  it("keeps the earlier lines of a compressed sub-agent's record beside one it read", async () => {
    const withZstd = harness(partlyCompressedSession());
    await run(withZstd, ['harvest']);
    const planBefore = withZstd.files.get(PLAN_LOG);
    const withoutZstd = harness([...withZstd.files], { noZstd: true });

    const result = await run(withoutZstd, ['harvest']);

    expect(result.exitCode).toBe(0);
    expect(sessionsIn(planBefore)).toEqual(['c0de0001']);
    expect(withoutZstd.files.get(PLAN_LOG)).toBe(planBefore);
    expect(withoutZstd.writes).toEqual([]);
  });

  it('says how many it left out when every record is compressed', async () => {
    const made = harness(
      [
        ...estateFiles(),
        [rollout(SESSION, '.zst'), recordOf(thread(SESSION), userMessage(1, '$ex-reason'))],
        subagentRecord('.zst'),
      ],
      { noZstd: true },
    );

    const result = await run(made, ['harvest']);

    expect([result.exitCode, made.writes]).toEqual([1, []]);
    expect(result.stderr).toContain('no session record of this repository was found');
    expect(result.stderr).toContain(
      'compressed Codex records not read, this Node runtime has no zstd: 2',
    );
    expect(outputOf(result)).not.toContain(HOME);
  });
});

describe("skill-use harvest: a sub-agent's record as an older Codex wrote it", () => {
  const inSource = (ownSessionId: boolean): unknown =>
    olderSubagentThread(SUBAGENT, { id: SESSION, named: 'in-source', ownSessionId });
  const besideItsId = olderSubagentThread(SUBAGENT, {
    id: SESSION,
    named: 'top-level',
    ownSessionId: true,
  });
  const withSubagent = (opening: unknown): [string, string][] => [
    ...estateFiles(),
    mainRecord(SESSION, '$ex-reason'),
    [rollout(SUBAGENT), recordOf(opening, execCommand(2, 's1', OPENS_PLAN))],
  ];

  it.each([
    ['in its source, its session id its own', inSource(true)],
    ['in its source, with no session id', inSource(false)],
    ['beside its id, its session id its own', besideItsId],
  ])('gives its uses to the session of the parent it names %s', async (_where, opening) => {
    const made = harness(withSubagent(opening));

    const result = await run(made, ['harvest']);

    expect(sessionsIn(made.files.get(PLAN_LOG))).toEqual(['c0de0001']);
    expect(made.files.get(PLAN_LOG)).toContain('"by":"subagent"');
    expect(result.stdout).toContain('sessions scanned: 1 (claude 0, codex 1; ');
    expect(result.stdout).toContain('sub-agent records scanned: 1 (claude 0, codex 1)\n');
  });

  it('counts it as its own session where it names no parent', async () => {
    const made = harness(
      withSubagent(
        olderSubagentThread(SUBAGENT, { id: SESSION, named: 'nowhere', ownSessionId: true }),
      ),
    );

    await run(made, ['harvest']);

    expect(sessionsIn(made.files.get(PLAN_LOG))).toEqual(['22222222']);
  });
});

describe('skill-use harvest: a Codex session with no record of its own', () => {
  it("is kept by where its first sub-agent was started, not where the platform's reviewer was", async () => {
    const reviewer = 'c0de0000-9999-7999-8999-999999999999';
    const made = harness([
      ...estateFiles(),
      [
        rollout(reviewer),
        recordOf(
          thread(reviewer, {
            sessionId: SESSION,
            source: 'subagent',
            threadSource: 'guardian_review',
            cwd: '/work/another-repository',
          }),
        ),
      ],
      subagentRecord(),
    ]);

    const result = await run(made, ['harvest']);

    expect(result.exitCode).toBe(0);
    expect(sessionsIn(made.files.get(PLAN_LOG))).toEqual(['c0de0001']);
    expect(result.stdout).toContain("Codex records left out, the platform's own reviewer's: 1\n");
  });
});
