/**
 * `skill-use report`, the topic's help and its usage errors, end to end over
 * in-memory seams. Each test proves what the run printed and its exit code.
 */
import { describe, expect, it } from 'vitest';

import { neverResolved, run, standardFiles } from './test-helpers/cli-fixtures.js';
import {
  CANONICAL_TEXT,
  estateFiles,
  harness,
  logFileOf,
  REPO,
  type Harness,
} from './test-helpers/in-memory-seams.js';

/** The table rows a run printed: each line split into its cells. */
const cellsOf = (stdout: string): readonly (readonly string[])[] =>
  stdout.split('\n').map((line) => line.trim().split(/\s{2,}/u));

/** A harness whose logs a harvest has filled. */
async function harvested(extra: readonly [string, string][] = []): Promise<Harness> {
  const made = harness([...standardFiles(), ...extra]);
  await run(made, ['harvest']);
  return made;
}

describe('skill-use report', () => {
  it('reads back what a harvest wrote, a row for each skill', async () => {
    const result = await run(await harvested(), ['report']);

    expect(result.exitCode).toBe(0);
    expect(cellsOf(result.stdout)).toEqual(
      expect.arrayContaining([
        [
          'skill',
          'asks',
          'text not read',
          'asked later',
          'calls unprompted',
          'calls prompted',
          'reads',
          'shell',
          'sub-agent',
        ],
        ['plan', '1', '1', '0', '0', '0', '0', '1', '0'],
        ['reason', '1', '0', '0', '0', '1', '1', '0', '1'],
      ]),
    );
    expect(result.stdout).toContain('skill-use report: 2 skills, 2 with a line in scope');
  });

  it('prints the report as JSON when asked', async () => {
    const result = await run(await harvested(), ['report', '--json']);

    const report: unknown = JSON.parse(result.stdout);
    expect(report).toMatchObject({
      scope: {},
      rows: [
        { name: 'plan', counts: { ownerAsks: 1, ownerAsksTextNotRead: 1, agentShell: 1 } },
        { name: 'reason', counts: { ownerAsks: 1, callsPrompted: 1, subagentLines: 1 } },
      ],
      skillsWithNoLine: [],
      logsWithNoSkill: [],
      unrecognised: 0,
      unreadable: 0,
    });
  });

  it('keeps to one session, and names the skills with no line in it', async () => {
    const result = await run(await harvested(), ['report', '--session', 'bbbbbbbb-2222']);

    expect(cellsOf(result.stdout)).toContainEqual(['plan', '0', '0', '0', '0', '0', '0', '1', '0']);
    expect(result.stdout).toContain('scope: session bbbbbbbb');
    expect(result.stdout).toContain('skills with no line in scope: reason');
  });

  it('keeps to the lines on or after a day', async () => {
    const result = await run(await harvested(), ['report', '--since', '2026-11-21']);

    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain('scope: since 2026-11-21');
    expect(result.stdout).toContain('skills with no line in scope: plan, reason');
  });

  it('keeps to one skill', async () => {
    const result = await run(await harvested(), ['report', '--skill', 'reason', '--json']);

    const report: unknown = JSON.parse(result.stdout);
    expect(report).toMatchObject({
      scope: { skill: 'reason' },
      rows: [{ name: 'reason' }],
      skillsWithNoLine: [],
    });
  });

  it('names the one skill it kept to, in the singular', async () => {
    const result = await run(await harvested(), ['report', '--skill', 'reason']);

    expect(result.stdout).toContain('skill-use report: 1 skill, 1 with a line in scope');
    expect(result.stdout).toContain('scope: skill reason');
  });

  it('lists a log whose folder holds no skill now apart from the skills', async () => {
    const retired =
      '{"at":"2026-11-01T09:00:00.000Z","session":"eeeeeeee","by":"owner","how":"command","skill":"renamed-away","when":"first","text_read":false}\n';
    const made = await harvested([[logFileOf('thinking/renamed-away'), retired]]);

    const result = await run(made, ['report']);

    expect(result.stdout).toContain('logs with no skill:');
    expect(cellsOf(result.stdout)).toContainEqual([
      'thinking/renamed-away',
      '1',
      '1',
      '0',
      '0',
      '0',
      '0',
      '0',
      '0',
    ]);
    expect(result.stdout).toContain('skill-use report: 2 skills, 2 with a line in scope');
  });

  it('counts the lines it could not read, and still reports', async () => {
    const made = await harvested();
    made.files.set(
      logFileOf('planning/plan'),
      `${made.files.get(logFileOf('planning/plan')) ?? ''}{"how":"note"}\nnot a record\n`,
    );

    const result = await run(made, ['report']);

    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain('lines not read: 1 unrecognised, 1 unreadable');
    expect(cellsOf(result.stdout)).toContainEqual(['plan', '1', '1', '0', '0', '0', '0', '1', '0']);
  });

  it('says plainly when no log holds a line', async () => {
    const result = await run(harness(estateFiles()), ['report']);

    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain('no use log holds a line in scope');
  });

  it('reports over a sink that refuses every path and fails every write: it needs neither', async () => {
    const filled = await harvested();
    const made = harness([...filled.files], { notIgnored: 'every', writeFailure: 'EACCES' });

    const result = await run(made, ['report']);

    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain('skill-use report: 2 skills, 2 with a line in scope');
  });

  it('counts, for a moved skill, the lines its old log still holds, with --skill too', async () => {
    const unscanned =
      '{"at":"2026-11-01T09:00:00.000Z","session":"99999999","by":"agent","how":"read","skill":"reason","authoring":false}\n';
    const made = await harvested();
    made.files.set(logFileOf('cognition/reason'), unscanned);
    made.files.delete(`${REPO}/.agent/skills/cognition/reason/SKILL-CANONICAL.md`);
    made.files.set(`${REPO}/.agent/skills/thinking/reason/SKILL-CANONICAL.md`, CANONICAL_TEXT);
    await run(made, ['harvest']);

    const all = await run(made, ['report']);
    const one = await run(made, ['report', '--skill', 'reason']);

    const row = ['reason', '1', '0', '0', '0', '1', '2', '0', '1'];
    expect(cellsOf(all.stdout)).toContainEqual(row);
    expect(cellsOf(one.stdout)).toContainEqual(row);
    expect(all.stdout).not.toContain('logs with no skill');
  });

  it("counts a moved skill's use once, after the harvest that follows the move", async () => {
    const made = await harvested();
    made.files.delete(`${REPO}/.agent/skills/cognition/reason/SKILL-CANONICAL.md`);
    made.files.set(`${REPO}/.agent/skills/thinking/reason/SKILL-CANONICAL.md`, CANONICAL_TEXT);
    await run(made, ['harvest']);

    const result = await run(made, ['report']);

    expect(cellsOf(result.stdout)).toContainEqual([
      'reason',
      '1',
      '0',
      '0',
      '0',
      '1',
      '1',
      '0',
      '1',
    ]);
    expect(result.stdout).not.toContain('logs with no skill');
  });
});

describe('skill-use: usage', () => {
  it.each([
    [['--help'], 'agent-tools skill-use <command>'],
    [['-h'], 'agent-tools skill-use <command>'],
    [['harvest', '--help'], 'skill-use harvest [--dry-run]'],
    [['report', '-h'], 'skill-use report [--session <id>]'],
  ])('prints help for %j without asking git for the primary checkout', async (argv, usage) => {
    const result = await run(harness([]), argv, { resolveCheckouts: neverResolved });

    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain(usage);
    expect(result.stderr).toBe('');
  });

  it.each([
    [[], 'a command is required'],
    [['gather'], 'unknown command: gather'],
    [['harvest', '--bogus'], 'unknown option: --bogus'],
    [['harvest', '--repo-root'], '--repo-root requires a value'],
    [['report', '--since', 'yesterday'], '--since expects a day as YYYY-MM-DD'],
    [['report', '--since', '2026-13-45'], '--since expects a day as YYYY-MM-DD'],
    [['report', '--session', ''], '--session expects a session id'],
  ])('refuses %j as a usage error', async (argv, message) => {
    const made = harness(standardFiles());

    const result = await run(made, argv, { resolveCheckouts: neverResolved });

    expect(result.exitCode).toBe(2);
    expect(result.stderr).toContain(message);
    expect(made.writes).toEqual([]);
  });

  it('refuses a skill that is not one now, and names the ones that are', async () => {
    const result = await run(await harvested(), ['report', '--skill', 'renamed-away']);

    expect(result.exitCode).toBe(2);
    expect(result.stderr).toContain('no skill named renamed-away');
    expect(result.stderr).toContain('plan, reason');
    expect(result.stdout + result.stderr).not.toContain(REPO);
  });
});
