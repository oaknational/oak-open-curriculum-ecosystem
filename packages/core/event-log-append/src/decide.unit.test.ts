/**
 * Proves `decide` and the domain guards from the source, with no test doubles.
 */

import { describe, expect, it } from 'vitest';

import { decide } from './decide.js';
import { isAppendCommand, isLogState, type LogState } from './domain.js';

const empty: LogState = { version: 0, window: 2, recentCommandIds: [] };

describe('decide: an append', () => {
  it('appends a current, new command, raising the version by one', () => {
    const state: LogState = { version: 4, window: 2, recentCommandIds: ['c'] };

    const decision = decide(state, { commandId: 'd', expectedVersion: 4, payload: 'p' });

    expect(decision).toEqual({
      kind: 'appended',
      state: { version: 5, window: 2, recentCommandIds: ['c', 'd'] },
      effects: [{ version: 5, commandId: 'd', payload: 'p' }],
    });
  });

  it('appends to an empty log at version 0, giving the first event version 1', () => {
    const decision = decide(empty, { commandId: 'a', expectedVersion: 0, payload: 'p' });

    expect(decision.effects).toEqual([{ version: 1, commandId: 'a', payload: 'p' }]);
  });

  it('forgets the oldest command id once the window is full', () => {
    const state: LogState = { version: 2, window: 2, recentCommandIds: ['a', 'b'] };

    const decision = decide(state, { commandId: 'c', expectedVersion: 2, payload: 'p' });

    expect(decision.state.recentCommandIds).toEqual(['b', 'c']);
  });

  it('carries the payload into the event as the same value', () => {
    const payload = { nested: ['anything'] };

    const decision = decide(empty, { commandId: 'a', expectedVersion: 0, payload });

    expect(decision.effects[0]?.payload).toBe(payload);
  });

  it('appends the last event the safe integers allow', () => {
    const last = Number.MAX_SAFE_INTEGER - 1;
    const state: LogState = { version: last, window: 2, recentCommandIds: [] };

    const decision = decide(state, { commandId: 'a', expectedVersion: last, payload: 'p' });

    expect(decision.state.version).toBe(Number.MAX_SAFE_INTEGER);
  });

  it('changes neither input', () => {
    const state: LogState = { version: 1, window: 2, recentCommandIds: ['a'] };
    const command = { commandId: 'b', expectedVersion: 1, payload: 'p' };

    decide(state, command);

    expect([state, command]).toEqual([
      { version: 1, window: 2, recentCommandIds: ['a'] },
      { commandId: 'b', expectedVersion: 1, payload: 'p' },
    ]);
  });
});

describe('decide: a retry', () => {
  const applied: LogState = { version: 1, window: 2, recentCommandIds: ['a'] };

  it('is a duplicate when it resends the applied command with its old version, leaving the state the same object', () => {
    const decision = decide(applied, { commandId: 'a', expectedVersion: 0, payload: 'p' });

    expect(decision).toEqual({ kind: 'duplicate', state: applied, effects: [] });
    expect(decision.state).toBe(applied);
  });

  it('is a duplicate when it carries the log’s current version', () => {
    const decision = decide(applied, { commandId: 'a', expectedVersion: 1, payload: 'p' });

    expect(decision.kind).toBe('duplicate');
  });

  it('is recognised while its id is in the window, after later appends', () => {
    const state: LogState = { version: 3, window: 2, recentCommandIds: ['b', 'c'] };

    const decision = decide(state, { commandId: 'b', expectedVersion: 1, payload: 'p' });

    expect(decision.kind).toBe('duplicate');
  });

  it('is stale, never appended, once its id has left the window', () => {
    const state: LogState = { version: 3, window: 2, recentCommandIds: ['b', 'c'] };

    const decision = decide(state, { commandId: 'a', expectedVersion: 0, payload: 'p' });

    expect(decision).toEqual({ kind: 'stale', state, effects: [] });
  });

  it('appends again when an id that has left the window comes with the current version', () => {
    const state: LogState = { version: 3, window: 2, recentCommandIds: ['b', 'c'] };

    const decision = decide(state, { commandId: 'a', expectedVersion: 3, payload: 'p' });

    expect(decision.kind).toBe('appended');
  });
});

describe('decide: a stale command', () => {
  const state: LogState = { version: 3, window: 2, recentCommandIds: ['c'] };

  it.each([
    { label: 'behind the log', expectedVersion: 2 },
    { label: 'ahead of the log', expectedVersion: 4 },
  ])(
    'is refused when its expected version is $label, with the state unchanged and no effect',
    ({ expectedVersion }) => {
      const decision = decide(state, { commandId: 'x', expectedVersion, payload: 'p' });

      expect(decision).toEqual({ kind: 'stale', state, effects: [] });
      expect(decision.state).toBe(state);
    },
  );
});

describe('decide: an exhausted log', () => {
  const full: LogState = { version: Number.MAX_SAFE_INTEGER, window: 2, recentCommandIds: [] };

  it('refuses a current, new command at the top of the safe integers', () => {
    const decision = decide(full, {
      commandId: 'a',
      expectedVersion: Number.MAX_SAFE_INTEGER,
      payload: 'p',
    });

    expect(decision).toEqual({ kind: 'exhausted', state: full, effects: [] });
  });

  it('reports a stale command as stale, not exhausted', () => {
    const decision = decide(full, { commandId: 'a', expectedVersion: 0, payload: 'p' });

    expect(decision.kind).toBe('stale');
  });
});

describe('decide: a command outside the domain', () => {
  it('refuses an empty command id', () => {
    const decision = decide(empty, { commandId: '', expectedVersion: 0, payload: 'p' });

    expect(decision).toEqual({ kind: 'invalid', input: 'command-id', state: empty, effects: [] });
  });

  it.each([
    { label: 'negative', expectedVersion: -1 },
    { label: 'fractional', expectedVersion: 0.5 },
    { label: 'NaN', expectedVersion: Number.NaN },
    { label: 'Infinity', expectedVersion: Number.POSITIVE_INFINITY },
    { label: '-Infinity', expectedVersion: Number.NEGATIVE_INFINITY },
    { label: 'past Number.MAX_SAFE_INTEGER', expectedVersion: Number.MAX_SAFE_INTEGER + 1 },
  ])('refuses an expected version that is $label', ({ expectedVersion }) => {
    const decision = decide(empty, { commandId: 'a', expectedVersion, payload: 'p' });

    expect(decision).toEqual({
      kind: 'invalid',
      input: 'expected-version',
      state: empty,
      effects: [],
    });
  });

  it('refuses a malformed retry as invalid, not as a duplicate', () => {
    const applied: LogState = { version: 1, window: 2, recentCommandIds: ['a'] };

    const decision = decide(applied, { commandId: 'a', expectedVersion: -1, payload: 'p' });

    expect(decision).toMatchObject({ kind: 'invalid', input: 'expected-version' });
  });

  it('judges the command id before the expected version', () => {
    const decision = decide(empty, { commandId: '', expectedVersion: -1, payload: 'p' });

    expect(decision).toMatchObject({ kind: 'invalid', input: 'command-id' });
  });
});

describe('decide: a state outside the domain', () => {
  it.each<{ readonly label: string; readonly state: LogState }>([
    { label: 'a negative version', state: { version: -1, window: 2, recentCommandIds: [] } },
    { label: 'a fractional version', state: { version: 0.5, window: 2, recentCommandIds: [] } },
    { label: 'a NaN version', state: { version: Number.NaN, window: 2, recentCommandIds: [] } },
    {
      label: 'an infinite version',
      state: { version: Number.POSITIVE_INFINITY, window: 2, recentCommandIds: [] },
    },
    {
      label: 'a version past the safe integers',
      state: { version: 2 ** 53, window: 2, recentCommandIds: [] },
    },
    { label: 'a window of 0', state: { version: 0, window: 0, recentCommandIds: [] } },
    { label: 'a negative window', state: { version: 0, window: -1, recentCommandIds: [] } },
    { label: 'a fractional window', state: { version: 0, window: 1.5, recentCommandIds: [] } },
    { label: 'a NaN window', state: { version: 0, window: Number.NaN, recentCommandIds: [] } },
    {
      label: 'an infinite window',
      state: { version: 0, window: Number.POSITIVE_INFINITY, recentCommandIds: [] },
    },
    {
      label: 'more recent ids than the window',
      state: { version: 3, window: 2, recentCommandIds: ['a', 'b', 'c'] },
    },
    {
      label: 'more recent ids than events',
      state: { version: 1, window: 2, recentCommandIds: ['a', 'b'] },
    },
    {
      label: 'a repeated recent id',
      state: { version: 2, window: 2, recentCommandIds: ['a', 'a'] },
    },
    { label: 'an empty recent id', state: { version: 1, window: 2, recentCommandIds: [''] } },
    {
      label: 'a hole among the recent ids',
      state: { version: 1, window: 2, recentCommandIds: new Array<string>(1) },
    },
  ])('refuses a state with $label, before judging the command', ({ state }) => {
    const decision = decide(state, { commandId: '', expectedVersion: -1, payload: 'p' });

    expect(decision).toEqual({ kind: 'invalid', input: 'state', state, effects: [] });
  });

  it('accepts a window of 1', () => {
    const state: LogState = { version: 0, window: 1, recentCommandIds: [] };

    const decision = decide(state, { commandId: 'a', expectedVersion: 0, payload: 'p' });

    expect(decision.state.recentCommandIds).toEqual(['a']);
  });
});

describe('isLogState: a value from outside the type system', () => {
  it.each([
    { label: 'an empty log', value: { version: 0, window: 2, recentCommandIds: [] } },
    { label: 'a full window', value: { version: 5, window: 2, recentCommandIds: ['a', 'b'] } },
  ])('admits $label', ({ value }) => {
    expect(isLogState(value)).toBe(true);
  });

  it.each<{ readonly label: string; readonly value: unknown }>([
    { label: 'null', value: null },
    { label: 'undefined, as a read that found nothing', value: undefined },
    { label: 'a string', value: 'state' },
    {
      label: 'a version that is a numeric string',
      value: { version: '0', window: 2, recentCommandIds: [] },
    },
    {
      label: 'a window that is a numeric string',
      value: { version: 0, window: '2', recentCommandIds: [] },
    },
    {
      label: 'recent ids that are not an array',
      value: { version: 1, window: 2, recentCommandIds: 'a' },
    },
    {
      label: 'a recent id that is not a string',
      value: { version: 1, window: 2, recentCommandIds: [1] },
    },
    { label: 'no version', value: { window: 2, recentCommandIds: [] } },
    { label: 'no window', value: { version: 0, recentCommandIds: [] } },
    { label: 'no recent ids', value: { version: 0, window: 2 } },
  ])('refuses $label', ({ value }) => {
    expect(isLogState(value)).toBe(false);
  });
});

describe('isAppendCommand: a value from outside the type system', () => {
  it('admits a command whose payload is of any type', () => {
    expect(isAppendCommand({ commandId: 'a', expectedVersion: 0, payload: undefined })).toBe(true);
  });

  it.each<{ readonly label: string; readonly value: unknown }>([
    { label: 'null', value: null },
    { label: 'undefined', value: undefined },
    { label: 'a string', value: 'command' },
    { label: 'a command id that is a number', value: { commandId: 7, expectedVersion: 0 } },
    { label: 'no command id', value: { expectedVersion: 0 } },
    {
      label: 'an expected version that is a numeric string',
      value: { commandId: 'a', expectedVersion: '0' },
    },
    { label: 'no expected version', value: { commandId: 'a' } },
    { label: 'a negative expected version', value: { commandId: 'a', expectedVersion: -1 } },
  ])('refuses $label', ({ value }) => {
    expect(isAppendCommand(value)).toBe(false);
  });
});
