/**
 * The TSDoc examples, run. Each test body opens with one `@example` block's
 * code exactly as the TSDoc gives it, then asserts what the block's comments
 * state. `scripts/check-documented-examples.ts`, run by this workspace's
 * `lint`, refuses the workspace when any block's lines are not found here in
 * order.
 */

import { describe, expect, it } from 'vitest';

import { decide, type LogState } from './index.js';

describe('decide examples', () => {
  it('Right use: an append, then its retry', () => {
    const empty: LogState = { version: 0, window: 16, recentCommandIds: [] };
    const command = { commandId: 'attempt-1', expectedVersion: 0, payload: 'answered' };
    const first = decide(empty, command);
    // first.kind is 'appended'; first.state.version is 1
    // first.effects is [{ version: 1, commandId: 'attempt-1', payload: 'answered' }]
    const retry = decide(first.state, command);
    // retry.kind is 'duplicate'; retry.state is first.state; retry.effects is []

    expect([first.kind, first.state.version]).toEqual(['appended', 1]);
    expect(first.effects).toEqual([{ version: 1, commandId: 'attempt-1', payload: 'answered' }]);
    expect([retry.kind, retry.state, retry.effects]).toEqual(['duplicate', first.state, []]);
    expect(retry.state).toBe(first.state);
  });

  it('Misuse: reusing a command id for a new command', () => {
    const empty: LogState = { version: 0, window: 16, recentCommandIds: [] };
    const first = decide(empty, { commandId: 'attempt', expectedVersion: 0, payload: 'one' });
    const reused = { commandId: 'attempt', expectedVersion: 1, payload: 'two' };
    const second = decide(first.state, reused);
    // second.kind is 'duplicate': the new payload is never appended

    expect([second.kind, second.effects]).toEqual(['duplicate', []]);
  });
});
