/**
 * The tool-call forms a Codex record can hold: which the scan reads as a
 * command, and which it counts as not read. Each test scans a literal record.
 */
import { describe, expect, it } from 'vitest';

import { scanCodexRecord, type CodexRecordScan } from './codex-scan.js';
import type { SkillPopulation } from './skill-population.js';
import {
  applyPatch,
  callItem,
  execCommand,
  functionCall,
  script,
  thread,
} from './test-helpers/codex-lines.js';
import { at } from './test-helpers/record-entries.js';

const SESSION = 'abcdef12';
const THREAD = 'abcdef12-1111-7111-8111-111111111111';
const population: SkillPopulation = { prefix: 'ex-', ids: new Set(['reason', 'plan']) };
const OPENS_REASON = 'cat .agent/skills/cognition/reason/SKILL-CANONICAL.md';

async function* stream(lines: readonly unknown[]): AsyncIterable<string> {
  yield* lines.map((line) => JSON.stringify(line));
}

const scan = (lines: readonly unknown[], subagentRecord = false): Promise<CodexRecordScan> =>
  scanCodexRecord(
    { population, session: SESSION, subagentRecord, ownerTyped: true },
    stream([thread(THREAD), ...lines]),
  );

const shellLine = (n: number, by: 'agent' | 'subagent' = 'agent'): unknown => ({
  at: at(n),
  session: SESSION,
  by,
  how: 'shell',
  skill: 'reason',
});

describe('scanCodexRecord: the forms of a shell call', () => {
  it('reads a `shell` call whose command is a shell given a script', async () => {
    const { events, callsNotRead } = await scan([
      functionCall(1, 'shell', 'c1', { command: ['/bin/bash', '-lc', OPENS_REASON] }),
    ]);

    expect(events).toEqual([shellLine(1)]);
    expect(callsNotRead).toBe(0);
  });

  it('reads a `shell` call whose command is a program and its arguments', async () => {
    const { events } = await scan([
      functionCall(1, 'shell', 'c1', { command: OPENS_REASON.split(' '), workdir: '/work' }),
    ]);

    expect(events).toEqual([shellLine(1)]);
  });

  it('reads a `shell_command` call, whose command is one line of text', async () => {
    const { events, callsNotRead } = await scan(
      [functionCall(1, 'shell_command', 'c1', { command: OPENS_REASON })],
      true,
    );

    expect(events).toEqual([shellLine(1, 'subagent')]);
    expect(callsNotRead).toBe(0);
  });
});

describe('scanCodexRecord: the calls it does not read', () => {
  it('counts no call of a form it reads, whether or not the call names a skill', async () => {
    const { callsNotRead } = await scan([
      execCommand(1, 'c1', 'ls'),
      script(2, 'c2', 'await tools.exec_command({ cmd: "ls" });'),
      applyPatch(3, 'c3', '*** Begin Patch\n*** Update File: notes.md\n*** End Patch'),
      functionCall(4, 'shell', 'c4', { command: ['ls'] }),
    ]);

    expect(callsNotRead).toBe(0);
  });

  it('counts each call item of another form, and reads no use from it', async () => {
    const { events, callsNotRead } = await scan([
      functionCall(1, 'write_stdin', 'c1', { session_id: 1, chars: `${OPENS_REASON}\n` }),
      functionCall(2, 'apply_patch', 'c2', { input: '*** Begin Patch\n*** End Patch' }),
      callItem(3, 'local_shell_call', { call_id: 'c3', action: { command: ['ls'] } }),
      callItem(4, 'custom_tool_call', { name: 'another', call_id: 'c4', input: 'text' }),
      callItem(5, 'web_search_call', { status: 'completed' }),
    ]);

    expect(events).toEqual([]);
    expect(callsNotRead).toBe(5);
  });

  it('counts a call of a form it reads whose arguments it cannot read', async () => {
    const { callsNotRead } = await scan([
      functionCall(1, 'exec_command', 'c1', 'not JSON'),
      functionCall(2, 'shell', 'c2', { command: 7 }),
      callItem(3, 'custom_tool_call', { name: 'exec', call_id: 'c3' }),
    ]);

    expect(callsNotRead).toBe(3);
  });

  it("counts a sub-agent's too, and no line that is no call", async () => {
    const { callsNotRead } = await scan(
      [
        functionCall(1, 'wait_agent', 'c1', { timeout_ms: 1 }),
        callItem(2, 'function_call_output', { call_id: 'c1', output: 'done' }),
        callItem(3, 'reasoning'),
      ],
      true,
    );

    expect(callsNotRead).toBe(1);
  });
});
