/**
 * What a service using the package sees, through its public entry only.
 *
 * The same file runs twice: against the source (`pnpm test`, where
 * `./index.js` is the source entry) and against the packed package installed
 * outside the monorepo (`pnpm test:e2e`, whose vitest config resolves
 * `./index.js` to the installed package's entry). It imports nothing else
 * from the package.
 */

import { describe, expect, it } from 'vitest';

import { decide, isLogState, type LogState } from './index.js';

const empty: LogState = { version: 0, window: 4, recentCommandIds: [] };

describe('a log built by successive decisions', () => {
  it('holds its events in the order they were sent, the version rising by one per append', () => {
    const first = decide(empty, { commandId: 'a', expectedVersion: 0, payload: 'first' });
    const second = decide(first.state, { commandId: 'b', expectedVersion: 1, payload: 'second' });
    const third = decide(second.state, { commandId: 'c', expectedVersion: 2, payload: 'third' });

    expect([...first.effects, ...second.effects, ...third.effects]).toEqual([
      { version: 1, commandId: 'a', payload: 'first' },
      { version: 2, commandId: 'b', payload: 'second' },
      { version: 3, commandId: 'c', payload: 'third' },
    ]);
    expect(third.state.version).toBe(3);
  });

  it('never appends a retried command twice, and tells the sender it was a duplicate', () => {
    const command = { commandId: 'a', expectedVersion: 0, payload: 'answer' };
    const sent = decide(empty, command);

    const retried = decide(sent.state, command);
    const retriedAgain = decide(retried.state, command);

    expect([retried.kind, retriedAgain.kind]).toEqual(['duplicate', 'duplicate']);
    expect([...retried.effects, ...retriedAgain.effects]).toEqual([]);
    expect(retriedAgain.state).toBe(sent.state);
  });

  it('refuses a command formed against an old version, leaving the log as it was', () => {
    const first = decide(empty, { commandId: 'a', expectedVersion: 0, payload: 'first' });

    const late = decide(first.state, { commandId: 'b', expectedVersion: 0, payload: 'late' });

    expect(late).toEqual({ kind: 'stale', state: first.state, effects: [] });
  });

  it('emits effects exactly when the state changes', () => {
    const appended = decide(empty, { commandId: 'a', expectedVersion: 0, payload: 'p' });
    const duplicate = decide(appended.state, { commandId: 'a', expectedVersion: 0, payload: 'p' });
    const stale = decide(appended.state, { commandId: 'b', expectedVersion: 0, payload: 'p' });
    const invalid = decide(appended.state, { commandId: 'c', expectedVersion: -1, payload: 'p' });

    // Each pair: [did the decision keep the state it was given?, how many effects?]
    expect([
      [appended.state === empty, appended.effects.length],
      [duplicate.state === appended.state, duplicate.effects.length],
      [stale.state === appended.state, stale.effects.length],
      [invalid.state === appended.state, invalid.effects.length],
    ]).toEqual([
      [false, 1],
      [true, 0],
      [true, 0],
      [true, 0],
    ]);
  });

  it('answers an out-of-domain version with a declared outcome, never a throw', () => {
    const decision = decide(empty, { commandId: 'a', expectedVersion: Number.NaN, payload: 'p' });

    expect(decision).toEqual({
      kind: 'invalid',
      input: 'expected-version',
      state: empty,
      effects: [],
    });
  });
});

describe('a state loaded from outside the type system', () => {
  it('is admitted as a state only when a run of decisions could have reached it', () => {
    const loaded: unknown = JSON.parse(
      JSON.stringify(decide(empty, { commandId: 'a', expectedVersion: 0, payload: 'p' }).state),
    );
    const forged: unknown = { version: 0, window: 4, recentCommandIds: ['a'] };

    expect([isLogState(loaded), isLogState(forged), isLogState(null)]).toEqual([
      true,
      false,
      false,
    ]);
  });
});
