/**
 * `skill-use harvest` over a Codex session it read only in part, end to end
 * over in-memory seams: a record cut off inside a line, a record that names
 * no thread, a session whose saved lines the part read would change, and the
 * tool calls the reader does not read. Every record is invented.
 */
import { describe, expect, it } from 'vitest';

import { run } from './test-helpers/cli-fixtures.js';
import {
  applyPatch,
  execCommand,
  functionCall,
  thread,
  userMessage,
} from './test-helpers/codex-lines.js';
import { estateFiles, harness, HOME, logFileOf } from './test-helpers/in-memory-seams.js';
import { recordOf } from './test-helpers/record-entries.js';

const DAY = `${HOME}/.codex/sessions/2026/11/20`;
const REASON_LOG = logFileOf('cognition/reason');
const PLAN_LOG = logFileOf('planning/plan');

const SESSION = 'c0de0001-1111-7111-8111-1111c0de0001';
const SUBAGENT = 'c0de0002-2222-7222-8222-222222222222';
const SECOND_SUBAGENT = 'c0de0004-4444-7444-8444-444444444444';
const OTHER = 'c0de0005-5555-7555-8555-5555c0de0005';

const rollout = (id: string): string => `${DAY}/rollout-2026-11-20T10-00-00-${id}.jsonl`;

const REASON_TEXT = '.agent/skills/cognition/reason/SKILL-CANONICAL.md';
const OPENS_PLAN = 'cat .agent/skills/planning/plan/SKILL-CANONICAL.md';
const OPENS_REASON = `cat ${REASON_TEXT}`;
const EDITS_REASON = `*** Begin Patch\n*** Update File: ${REASON_TEXT}\n@@\n-old\n+new\n*** End Patch`;

/** The opening of a record line, cut off inside it: what a record still being written ends with. */
const CUT_OFF = '{"timestamp":"2026-11-20T10:00:09.000Z","type":"respon';

const mainRecord = (id: string, ...lines: readonly unknown[]): [string, string] => [
  rollout(id),
  recordOf(thread(id), ...lines),
];

const subagentRecord = (id: string, ...lines: readonly unknown[]): [string, string] => [
  rollout(id),
  recordOf(thread(id, { sessionId: SESSION, source: 'subagent' }), ...lines),
];

/** Two sessions of the repository: one whose two sub-agents open skill texts, one alone. */
const sessions = (): [string, string][] => [
  ...estateFiles(),
  mainRecord(SESSION, userMessage(1, '$ex-reason')),
  subagentRecord(SUBAGENT, execCommand(2, 's1', OPENS_PLAN)),
  subagentRecord(SECOND_SUBAGENT, execCommand(3, 's2', OPENS_REASON)),
  mainRecord(OTHER, userMessage(1, '$ex-reason')),
];

/** A session whose agent opens a skill's text and whose sub-agent edits that skill. */
const authoring = (): [string, string][] => [
  ...estateFiles(),
  mainRecord(SESSION, execCommand(1, 'c1', OPENS_REASON)),
  subagentRecord(SUBAGENT, applyPatch(2, 's1', EDITS_REASON)),
];

/** A session whose record holds, after the lines given, two calls of forms the reader does not read. */
const withOtherCalls = (...lines: readonly unknown[]): [string, string][] => [
  ...estateFiles(),
  mainRecord(
    SESSION,
    ...lines,
    functionCall(6, 'write_stdin', 'c6', { session_id: 1, chars: 'ls\n' }),
    functionCall(7, 'apply_patch', 'c7', { input: EDITS_REASON }),
  ),
];

const linesOf = (log: string | undefined): readonly string[] =>
  (log ?? '').split('\n').filter((line) => line.length > 0);

describe('skill-use harvest: a Codex record cut off inside a line', () => {
  it("keeps every saved line of the record's session, and still replaces a session read whole", async () => {
    const made = harness(sessions());
    await run(made, ['harvest']);
    const saved = linesOf(made.files.get(REASON_LOG)).filter((line) => line.includes('c0de0001'));

    made.files.set(rollout(SESSION), `${recordOf(thread(SESSION))}${CUT_OFF}`);
    made.files.set(...mainRecord(OTHER, userMessage(1, 'no skill is named')));
    const result = await run(made, ['harvest']);

    expect(saved).toHaveLength(2);
    expect(linesOf(made.files.get(REASON_LOG))).toEqual(saved);
    expect(result.stdout).toContain('Codex record lines not read: 1\n');
  });

  it('adds the uses its whole lines hold', async () => {
    const made = harness(sessions());
    await run(made, ['harvest']);

    made.files.set(
      rollout(SESSION),
      `${recordOf(thread(SESSION), userMessage(1, '$ex-reason'), execCommand(5, 'c5', OPENS_PLAN))}${CUT_OFF}`,
    );
    const result = await run(made, ['harvest']);

    expect(result.stdout).toContain('lines added: 1, corrected: 0, removed: 0\n');
    expect(
      linesOf(made.files.get(PLAN_LOG)).map((line) => /"by":"(\w+)"/u.exec(line)?.[1]),
    ).toEqual(['subagent', 'agent']);
  });
});

describe('skill-use harvest: a Codex record that names no thread', () => {
  it.each([
    ['holds no line', ''],
    ['opens with a line that is no record line', 'not a record\n'],
  ])('removes no Codex line where a record %s: it may be any session’s', async (_, text) => {
    const made = harness(sessions());
    await run(made, ['harvest']);
    const planBefore = made.files.get(PLAN_LOG);
    const reasonBefore = made.files.get(REASON_LOG);

    made.files.set(rollout(SUBAGENT), text);
    made.files.set(...mainRecord(OTHER, userMessage(1, 'no skill is named')));
    const result = await run(made, ['harvest']);

    expect(planBefore).toContain('"by":"subagent"');
    expect(made.files.get(PLAN_LOG)).toBe(planBefore);
    expect(made.files.get(REASON_LOG)).toBe(reasonBefore);
    expect(result.stdout).toContain(
      'sessions passed over, naming no working directory or no session id: 1\n',
    );
  });
});

describe('skill-use harvest: saved lines of a session read in part', () => {
  it('keep their values where the record that set them is not read', async () => {
    const made = harness(authoring());
    await run(made, ['harvest']);
    const before = made.files.get(REASON_LOG);

    made.damaged.set(rollout(SUBAGENT), 1);
    const result = await run(made, ['harvest']);

    expect(before).toContain('"authoring":true');
    expect(made.files.get(REASON_LOG)).toBe(before);
    expect(result.stdout).toContain('lines added: 0, corrected: 0, removed: 0\n');
  });

  it('are joined by the lines the part read holds that were not saved', async () => {
    const made = harness(authoring());
    await run(made, ['harvest']);
    const before = linesOf(made.files.get(REASON_LOG));

    made.damaged.set(rollout(SUBAGENT), 1);
    made.files.set(
      ...mainRecord(
        SESSION,
        execCommand(1, 'c1', OPENS_REASON),
        execCommand(4, 'c4', OPENS_REASON),
      ),
    );
    await run(made, ['harvest']);

    const after = linesOf(made.files.get(REASON_LOG));
    expect(after.slice(0, before.length)).toEqual(before);
    expect(after).toHaveLength(before.length + 1);
  });
});

describe('skill-use harvest: the tool calls a Codex record holds that are not read', () => {
  it('counts them in the summary, as text and as JSON', async () => {
    const made = harness(withOtherCalls(userMessage(1, '$ex-reason')));

    const text = await run(made, ['harvest', '--dry-run']);
    const json = await run(made, ['harvest', '--dry-run', '--json']);

    expect(text.stdout).toContain('Codex tool calls not read as a command or a patch: 2\n');
    const summary: unknown = JSON.parse(json.stdout);
    expect(summary).toMatchObject({ toolCallsNotRead: 2 });
  });

  it('prints no such line where every call was read', async () => {
    const made = harness(sessions());

    const result = await run(made, ['harvest']);

    expect(result.stdout).not.toContain('tool calls not read');
  });

  it('counts them where it found no use at all', async () => {
    const made = harness(withOtherCalls());

    const result = await run(made, ['harvest']);

    expect(result.exitCode).toBe(1);
    expect(result.stderr).toContain('Codex tool calls not read as a command or a patch: 2');
  });
});

describe('skill-use report: a session named by a whole id', () => {
  it("widens to no Codex session for an id that is not Codex's", async () => {
    const made = harness(sessions());
    await run(made, ['harvest']);

    const result = await run(made, ['report', '--session', 'aaaaaaaa-1111-4111-8111-1111c0de0001']);

    expect(result.stdout).not.toContain('Codex session');
    expect(result.stdout).toContain('sessions with a line in scope: claude 0, codex 0\n');
  });

  it("names the Codex session of an id that is Codex's", async () => {
    const made = harness(sessions());
    await run(made, ['harvest']);

    const result = await run(made, ['report', '--session', SESSION]);

    expect(result.stdout).toContain('or Codex session c0de0001');
    expect(result.stdout).toContain('sessions with a line in scope: claude 0, codex 1\n');
  });
});
