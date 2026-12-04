/**
 * `skill-use harvest` and `report` over Codex session records, end to end
 * over in-memory seams: which Codex sessions are read, what is written for
 * them beside Claude Code's, and what the run prints. Every record is
 * invented.
 */
import { describe, expect, it } from 'vitest';

import type { UseLine } from './log-line.js';
import { run, standardFiles } from './test-helpers/cli-fixtures.js';
import {
  execCommand,
  execCommandOutput,
  adapterWithText,
  thread,
  userMessage,
} from './test-helpers/codex-lines.js';
import { estateFiles, harness, HOME, logFileOf, REPO } from './test-helpers/in-memory-seams.js';
import { at, recordOf } from './test-helpers/record-entries.js';

const CODEX_HOME = `${HOME}/.codex`;
const DAY = `${CODEX_HOME}/sessions/2026/11/20`;
const REASON_LOG = logFileOf('cognition/reason');
const PLAN_LOG = logFileOf('planning/plan');

/** A Codex session started in the checkout, and its sub-agent's thread. */
const SESSION = 'c0de0001-1111-7111-8111-1111c0de0001';
const SUBAGENT = 'c0de0002-2222-7222-8222-222222222222';
/** A Codex session started in another repository. */
const ELSEWHERE = 'c0de0003-3333-7333-8333-333333333333';

const rollout = (day: string, id: string, suffix = ''): string =>
  `${day}/rollout-2026-11-20T10-00-00-${id}.jsonl${suffix}`;

const OWNER_TEXT = 'an invented request with $ex-reason in it';
const ELSEWHERE_CWD = '/work/another-repository';

/** The records of one Codex session of the repository, with a sub-agent, beside one of another repository. */
function codexFiles(): [string, string][] {
  return [
    [
      rollout(DAY, SESSION),
      recordOf(
        thread(SESSION),
        userMessage(1, OWNER_TEXT),
        execCommand(2, 'c1', 'cat .agents/skills/ex-reason/SKILL.md'),
        execCommandOutput(3, 'c1', adapterWithText('ex-reason')),
      ),
    ],
    [
      rollout(DAY, SUBAGENT),
      recordOf(
        thread(SUBAGENT, { sessionId: SESSION, source: 'subagent' }),
        execCommand(4, 's1', 'cat .agent/skills/planning/plan/SKILL-CANONICAL.md'),
      ),
    ],
    [
      rollout(`${CODEX_HOME}/sessions/2026/11/21`, ELSEWHERE),
      recordOf(thread(ELSEWHERE, { cwd: ELSEWHERE_CWD }), userMessage(1, '$ex-plan')),
    ],
  ];
}

const logOf = (...lines: readonly UseLine[]): string =>
  lines.map((line) => `${JSON.stringify(line)}\n`).join('');

const EXPECTED_REASON_LOG = logOf(
  {
    at: at(1),
    session: 'c0de0001',
    platform: 'codex',
    by: 'owner',
    how: 'command',
    skill: 'reason',
    when: 'first',
    text_read: true,
  },
  {
    at: at(2),
    session: 'c0de0001',
    platform: 'codex',
    by: 'agent',
    how: 'shell',
    skill: 'reason',
    authoring: false,
  },
);

const EXPECTED_PLAN_LOG = logOf({
  at: at(4),
  session: 'c0de0001',
  platform: 'codex',
  by: 'subagent',
  how: 'shell',
  skill: 'plan',
  authoring: false,
});

const outputOf = (result: { readonly stdout: string; readonly stderr: string }): string =>
  result.stdout + result.stderr;

describe('skill-use harvest: Codex sessions', () => {
  it("writes a Codex session's uses, its sub-agent's among them, where no Claude Code record exists", async () => {
    const made = harness([...estateFiles(), ...codexFiles()]);

    const result = await run(made, ['harvest']);

    expect(result.exitCode).toBe(0);
    expect(made.writes).toEqual([
      { path: PLAN_LOG, text: EXPECTED_PLAN_LOG },
      { path: REASON_LOG, text: EXPECTED_REASON_LOG },
    ]);
  });

  it('counts the sessions of each platform, and the Codex session started elsewhere as passed over', async () => {
    const result = await run(harness([...standardFiles(), ...codexFiles()]), ['harvest']);

    expect(result.stdout).toContain(
      'sessions scanned: 3 (claude 2, codex 1; 3 with an owner prompt)\n',
    );
    expect(result.stdout).toContain(
      'sessions passed over, launched outside the primary checkout: 2\n',
    );
    expect(result.stdout).toContain('sub-agent records scanned: 2 (claude 1, codex 1)\n');
  });

  it("keeps both platforms' lines in one log", async () => {
    const made = harness([...standardFiles(), ...codexFiles()]);

    await run(made, ['harvest']);

    const lines = (made.files.get(REASON_LOG) ?? '').split('\n').filter((line) => line.length > 0);
    expect(lines.filter((line) => line.includes('"platform":"claude"'))).toHaveLength(4);
    expect(lines.filter((line) => line.includes('"platform":"codex"'))).toHaveLength(2);
  });

  it('changes nothing on a second run', async () => {
    const made = harness([...standardFiles(), ...codexFiles()]);
    await run(made, ['harvest']);
    const written = made.writes.length;

    const result = await run(made, ['harvest']);

    expect(made.writes).toHaveLength(written);
    expect(result.stdout).toContain('lines added: 0, corrected: 0, removed: 0\n');
  });

  it("does not replace a Claude Code session's lines when a Codex session has the same key", async () => {
    const sameKey = '01939999-9999-7999-8999-9999aaaaaaaa';
    const made = harness([
      ...standardFiles(),
      [
        rollout(DAY, sameKey),
        recordOf(thread(sameKey), execCommand(9, 'c1', 'cat .agents/skills/ex-reason/SKILL.md')),
      ],
    ]);
    await run(made, ['harvest']);
    const withBoth = made.files.get(REASON_LOG) ?? '';

    made.files.delete(rollout(DAY, sameKey));
    await run(made, ['harvest']);

    expect(
      withBoth.split('\n').filter((line) => line.includes('"session":"aaaaaaaa"')),
    ).toHaveLength(5);
    expect(made.files.get(REASON_LOG)).toBe(withBoth);
  });

  it('reads a compressed record, and the uncompressed one where a thread has both', async () => {
    const made = harness([
      ...estateFiles(),
      [rollout(DAY, SESSION, '.zst'), recordOf(thread(SESSION), userMessage(1, '$ex-plan'))],
      [rollout(DAY, SESSION), recordOf(thread(SESSION), userMessage(1, '$ex-reason'))],
      [rollout(DAY, SUBAGENT, '.zst'), recordOf(thread(SUBAGENT), userMessage(2, '$ex-plan'))],
    ]);

    await run(made, ['harvest']);

    expect(made.writes.map((write) => [write.path, write.text.split('\n').length - 1])).toEqual([
      [PLAN_LOG, 1],
      [REASON_LOG, 1],
    ]);
  });

  it("leaves out the platform's own reviewer's record, and counts it", async () => {
    const reviewer = 'c0de0009-9999-7999-8999-999999999999';
    const made = harness([
      ...estateFiles(),
      ...codexFiles(),
      [
        rollout(DAY, reviewer),
        recordOf(
          thread(reviewer, {
            sessionId: SESSION,
            source: 'subagent',
            threadSource: 'guardian_review',
          }),
          execCommand(5, 'r1', 'cat .agent/skills/planning/plan/SKILL-CANONICAL.md'),
        ),
      ],
    ]);

    const result = await run(made, ['harvest']);

    expect(made.files.get(PLAN_LOG)).toBe(EXPECTED_PLAN_LOG);
    expect(result.stdout).toContain("Codex records left out, the platform's own reviewer's: 1\n");
  });

  it('reads no owner line from a session a program drives, and still reads what its agent did', async () => {
    const made = harness([
      ...estateFiles(),
      [
        rollout(DAY, SESSION),
        recordOf(
          thread(SESSION, { source: 'exec' }),
          userMessage(1, '$ex-plan'),
          execCommand(2, 'c1', 'cat .agents/skills/ex-reason/SKILL.md'),
        ),
      ],
    ]);

    const result = await run(made, ['harvest']);

    expect(made.writes.map((write) => write.path)).toEqual([REASON_LOG]);
    expect(result.stdout).toContain(
      'sessions scanned: 1 (claude 0, codex 1; 0 with an owner prompt)',
    );
  });

  it('counts a malformed line of a Codex record and reads the rest of the record', async () => {
    const made = harness([
      ...estateFiles(),
      [
        rollout(DAY, SESSION),
        `${recordOf(thread(SESSION))}{"timestamp":"2026-11-20T10:00:01.000Z","type":"respon\n${recordOf(userMessage(2, '$ex-reason'))}`,
      ],
    ]);

    const result = await run(made, ['harvest']);

    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain('Codex record lines not read: 1\n');
    expect(made.writes.map((write) => write.path)).toEqual([REASON_LOG]);
  });

  it('counts a record that opens with no thread as passed over', async () => {
    const made = harness([
      ...estateFiles(),
      ...codexFiles(),
      [rollout(DAY, 'c0de0007-7777-7777-8777-777777777777'), 'not a record\n'],
    ]);

    const result = await run(made, ['harvest']);

    expect(result.stdout).toContain(
      'sessions passed over, naming no working directory or no session id: 1\n',
    );
  });
});

/** The session key of each line of a log, in order. */
const sessionsIn = (log: string | undefined): readonly unknown[] =>
  (log ?? '')
    .split('\n')
    .filter((line) => line.length > 0)
    .map((line) => /"session":"([^"]*)"/u.exec(line)?.[1]);

/** One record to read as it is, and two compressed: a sub-agent's and another repository's. */
const partlyCompressed = (): [string, string][] => [
  ...estateFiles(),
  [rollout(DAY, SESSION), recordOf(thread(SESSION), userMessage(1, '$ex-reason'))],
  [rollout(DAY, SUBAGENT, '.zst'), recordOf(thread(SUBAGENT), userMessage(2, '$ex-plan'))],
  [rollout(DAY, ELSEWHERE, '.zst'), recordOf(thread(ELSEWHERE), userMessage(3, '$ex-plan'))],
];

describe('skill-use harvest: two Codex sessions started in the same minute', () => {
  /** Two ids that open with the same time and close differently. */
  const EARLIER = '0193a1b2-c3d4-7000-8000-0000aaaa0001';
  const LATER = '0193a1b2-c3d5-7000-8000-0000bbbb0002';
  const records = (): [string, string][] => [
    [rollout(DAY, EARLIER), recordOf(thread(EARLIER), userMessage(1, '$ex-reason'))],
    [rollout(DAY, LATER), recordOf(thread(LATER), userMessage(2, '$ex-reason'))],
  ];
  it('names each by its own key', async () => {
    const made = harness([...estateFiles(), ...records()]);

    await run(made, ['harvest']);

    expect(sessionsIn(made.files.get(REASON_LOG))).toEqual(['aaaa0001', 'bbbb0002']);
  });

  it('counts both in the report', async () => {
    const made = harness([...estateFiles(), ...records()]);
    await run(made, ['harvest']);

    const result = await run(made, ['report']);

    expect(result.stdout).toContain('sessions with a line in scope: claude 0, codex 2\n');
  });

  it('keeps a report to one of them, named by its whole id', async () => {
    const made = harness([...estateFiles(), ...records()]);
    await run(made, ['harvest']);

    const result = await run(made, ['report', '--session', LATER]);

    expect(result.stdout).toContain('sessions with a line in scope: claude 0, codex 1\n');
  });

  it("removes only one session's lines when its record no longer holds the use", async () => {
    const made = harness([...estateFiles(), ...records()]);
    await run(made, ['harvest']);

    made.files.set(rollout(DAY, EARLIER), recordOf(thread(EARLIER), userMessage(1, 'no skill')));
    await run(made, ['harvest']);

    expect(sessionsIn(made.files.get(REASON_LOG))).toEqual(['bbbb0002']);
  });

  it("keeps a session's lines when its record is gone and the other is scanned again", async () => {
    const made = harness([...estateFiles(), ...records()]);
    await run(made, ['harvest']);

    made.files.delete(rollout(DAY, EARLIER));
    await run(made, ['harvest']);

    expect(sessionsIn(made.files.get(REASON_LOG))).toEqual(['aaaa0001', 'bbbb0002']);
  });
});

describe('skill-use harvest: a runtime that cannot decompress', () => {
  it('says so in one line that counts the records left out, and reads the rest', async () => {
    const made = harness(partlyCompressed(), { noZstd: true });

    const result = await run(made, ['harvest']);

    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain(
      'Codex compressed records NOT READ, this Node runtime has no zstd: 2\n',
    );
    expect(made.writes.map((write) => write.path)).toEqual([REASON_LOG]);
  });

  it('gives the count as JSON', async () => {
    const result = await run(harness(partlyCompressed(), { noZstd: true }), ['harvest', '--json']);

    const summary: unknown = JSON.parse(result.stdout);
    expect(summary).toMatchObject({ compressedRecordsNotRead: 2 });
  });

  it('prints no such line where every record was read', async () => {
    const result = await run(harness(partlyCompressed()), ['harvest']);

    expect(result.stdout).not.toContain('NOT READ');
  });
});

describe('skill-use harvest: where the Codex records are', () => {
  it('reads Claude Code alone, as before, where there is no Codex directory', async () => {
    const result = await run(harness(standardFiles()), ['harvest']);

    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain('sessions scanned: 2 (claude 2, codex 0; ');
  });

  it('reads Codex alone where there is no Claude Code directory', async () => {
    const result = await run(harness([...estateFiles(), ...codexFiles()]), ['harvest']);

    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain('sessions scanned: 1 (claude 0, codex 1; ');
  });

  it('reads the Codex home that CODEX_HOME names', async () => {
    const moved = codexFiles().map(([path, text]): [string, string] => [
      path.replace(CODEX_HOME, '/elsewhere/codex-home'),
      text,
    ]);

    const result = await run(harness([...estateFiles(), ...moved]), ['harvest'], {
      env: { HOME, CODEX_HOME: '/elsewhere/codex-home' },
    });

    expect(result.stdout).toContain('sessions scanned: 1 (claude 0, codex 1; ');
  });

  it('reads the Codex home that --codex-dir names, over CODEX_HOME', async () => {
    const moved = codexFiles().map(([path, text]): [string, string] => [
      path.replace(CODEX_HOME, '/named/codex-home'),
      text,
    ]);

    const result = await run(
      harness([...estateFiles(), ...moved]),
      ['harvest', '--codex-dir', '/named/codex-home'],
      { env: { HOME, CODEX_HOME: '/elsewhere/codex-home' } },
    );

    expect(result.stdout).toContain('sessions scanned: 1 (claude 0, codex 1; ');
  });

  it("fails, naming both platforms' directories, when neither exists", async () => {
    const result = await run(harness(estateFiles()), ['harvest']);

    expect(result.exitCode).toBe(1);
    expect(result.stderr).toContain('no session-records directory exists');
    expect(result.stderr).toContain('--codex-dir');
  });

  it('fails without writing when a Codex record cannot be read', async () => {
    const made = harness([...standardFiles(), ...codexFiles()]);
    made.unreadable.add(rollout(DAY, SUBAGENT));

    const result = await run(made, ['harvest']);

    expect(result.exitCode).toBe(1);
    expect(made.writes).toEqual([]);
    expect(outputOf(result)).not.toContain(HOME);
  });
});

describe('skill-use: what a Codex record never reaches', () => {
  it.each([
    [['harvest']],
    [['harvest', '--dry-run']],
    [['harvest', '--json']],
    [['report']],
    [['report', '--json']],
  ])(
    'prints no prompt text, no working directory, no path under the home directory and no whole id: %j',
    async (argv) => {
      const made = harness([...estateFiles(), ...codexFiles()]);
      await run(made, ['harvest']);

      const result = await run(made, argv);

      expect(result.exitCode).toBe(0);
      const output = outputOf(result);
      expect(output).not.toContain('an invented request');
      expect(output).not.toContain(ELSEWHERE_CWD);
      expect(output).not.toContain(HOME);
      expect(output).not.toContain(REPO);
      expect(output).not.toContain(SESSION);
      expect(output).not.toContain('invented base instructions');
    },
  );

  it('writes to a log only times, the session key, the platform and skill names', async () => {
    const made = harness([...estateFiles(), ...codexFiles()]);

    await run(made, ['harvest']);

    const written = made.writes.map((write) => write.text).join('');
    expect(written).not.toContain('invented');
    expect(written).not.toContain(SESSION);
    expect(written).not.toContain('/work');
    expect(written).not.toContain('SKILL.md');
  });
});

describe('skill-use report: the platforms', () => {
  it('says how many sessions of each platform have a line in scope', async () => {
    const made = harness([...standardFiles(), ...codexFiles()]);
    await run(made, ['harvest']);

    const result = await run(made, ['report']);

    expect(result.stdout).toContain('sessions with a line in scope: claude 2, codex 1\n');
  });

  it('gives the same counts as JSON', async () => {
    const made = harness([...standardFiles(), ...codexFiles()]);
    await run(made, ['harvest']);

    const result = await run(made, ['report', '--json']);

    const report: unknown = JSON.parse(result.stdout);
    expect(report).toMatchObject({ sessions: { claude: 2, codex: 1 } });
  });

  it("counts a Codex agent's opening of a skill's text as shell, never as a read or a call", async () => {
    const made = harness([...estateFiles(), ...codexFiles()]);
    await run(made, ['harvest']);

    const result = await run(made, ['report', '--json']);

    const report: unknown = JSON.parse(result.stdout);
    expect(report).toMatchObject({
      rows: [
        { name: 'plan', counts: { subagentLines: 1 } },
        {
          name: 'reason',
          counts: {
            ownerAsks: 1,
            ownerAsksTextNotRead: 0,
            agentShell: 1,
            agentReads: 0,
            callsPrompted: 0,
            callsUnprompted: 0,
          },
        },
      ],
    });
  });

  it("counts a line that names no platform, written before Codex was read, as Claude Code's", async () => {
    const made = harness([
      ...estateFiles(),
      [
        REASON_LOG,
        '{"at":"2026-11-01T09:00:00.000Z","session":"99999999","by":"agent","how":"read","skill":"reason","authoring":false}\n',
      ],
    ]);

    const result = await run(made, ['report']);

    expect(result.stdout).toContain('sessions with a line in scope: claude 1, codex 0\n');
  });
});
