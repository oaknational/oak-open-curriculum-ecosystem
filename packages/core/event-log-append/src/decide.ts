/**
 * The pure decision of a versioned, idempotent append to an event log.
 */

import {
  invalidCommandInput,
  isLogState,
  type AppendCommand,
  type AppendedEvent,
  type InvalidInput,
  type LogState,
} from './domain.js';

/**
 * The outcome of {@link decide}: the next state and the effects to emit.
 *
 * @remarks
 * Only `appended` changes the state, and only `appended` carries an effect:
 * the one event to append. Every other outcome returns the state it was given,
 * the same object, and no effects. On `invalid` with `input: 'state'`, that
 * object is outside the domain, whatever its declared type: it is not a state
 * to store.
 *
 * - `appended`: the command was current and new; its event is the effect.
 * - `duplicate`: the command id is among the recently appended ones; the
 *   command was already applied, so nothing is appended again.
 * - `stale`: the command's expected version is not the log's version.
 * - `exhausted`: the log is at `Number.MAX_SAFE_INTEGER` and can take no
 *   further event without leaving the safe integers.
 * - `invalid`: an input lies outside the domain; `input` names which.
 */
export type Decision<P> =
  | {
      readonly kind: 'appended';
      readonly state: LogState;
      readonly effects: readonly [AppendedEvent<P>];
    }
  | {
      readonly kind: 'duplicate' | 'stale' | 'exhausted';
      readonly state: LogState;
      readonly effects: readonly [];
    }
  | {
      readonly kind: 'invalid';
      readonly input: InvalidInput;
      readonly state: LogState;
      readonly effects: readonly [];
    };

/** The outcomes that leave the state as it was. They carry no payload. */
type Refusal = Exclude<Decision<never>, { readonly kind: 'appended' }>;

/**
 * The refusal a command meets, in order of precedence, or `undefined` when it
 * is to be appended. The order is the contract's: see the README.
 */
function refusalOf<P>(state: LogState, command: AppendCommand<P>): Refusal | undefined {
  if (!isLogState(state)) {
    return { kind: 'invalid', input: 'state', state, effects: [] };
  }
  const input = invalidCommandInput(command);
  if (input !== undefined) {
    return { kind: 'invalid', input, state, effects: [] };
  }
  if (state.recentCommandIds.includes(command.commandId)) {
    return { kind: 'duplicate', state, effects: [] };
  }
  if (command.expectedVersion !== state.version) {
    return { kind: 'stale', state, effects: [] };
  }
  if (state.version === Number.MAX_SAFE_INTEGER) {
    return { kind: 'exhausted', state, effects: [] };
  }
  return undefined;
}

/**
 * Decides one append to an event log: the next state, and the events to
 * append as its effects.
 *
 * @remarks
 * Pure: the same state and command always give the same decision, and
 * neither input is changed. Every input outside the domain gives a declared
 * outcome; `decide` never throws, even for a JavaScript caller that passes a
 * value of another type. A typed caller holding a value from outside the type
 * system narrows it first with {@link isLogState} or {@link isAppendCommand}.
 *
 * Contract:
 * - A command that is current (its `expectedVersion` is the log's version)
 *   and new (its id is not among the recent ones) is `appended`: the version
 *   rises by one, the event is the one effect, and the id is remembered,
 *   forgetting the oldest once `window` ids are held.
 * - A command whose id is among the recent ones is a `duplicate`, whatever
 *   its expected version: a retry carries the version it was formed against,
 *   which its own append has since made stale, and it must learn that it was
 *   applied, not that it was refused.
 * - Otherwise a command that is not current is `stale`.
 * - A current, new command at version `Number.MAX_SAFE_INTEGER` is
 *   `exhausted`.
 * - A state or command outside the domain is `invalid`, checked first: the
 *   state, then the command id, then the expected version.
 *
 * A retry that resends the identical command can never append twice, inside
 * the window or out of it: its append raised the version past its expected
 * version. The window decides only whether it is told `duplicate` or `stale`.
 *
 * @param state - The log's current state, as the last decision left it.
 * @param command - The command to decide.
 * @returns The decision: its kind, the next state and the effects.
 *
 * @example Right use: an append, then its retry
 * ```ts
 * const empty: LogState = { version: 0, window: 16, recentCommandIds: [] };
 * const command = { commandId: 'attempt-1', expectedVersion: 0, payload: 'answered' };
 * const first = decide(empty, command);
 * // first.kind is 'appended'; first.state.version is 1
 * // first.effects is [{ version: 1, commandId: 'attempt-1', payload: 'answered' }]
 * const retry = decide(first.state, command);
 * // retry.kind is 'duplicate'; retry.state is first.state; retry.effects is []
 * ```
 *
 * @example Misuse: reusing a command id for a new command
 * ```ts
 * const empty: LogState = { version: 0, window: 16, recentCommandIds: [] };
 * const first = decide(empty, { commandId: 'attempt', expectedVersion: 0, payload: 'one' });
 * const reused = { commandId: 'attempt', expectedVersion: 1, payload: 'two' };
 * const second = decide(first.state, reused);
 * // second.kind is 'duplicate': the new payload is never appended
 * ```
 */
export function decide<P>(state: LogState, command: AppendCommand<P>): Decision<P> {
  const refusal = refusalOf(state, command);
  if (refusal !== undefined) {
    return refusal;
  }
  const version = state.version + 1;
  return {
    kind: 'appended',
    state: {
      version,
      window: state.window,
      recentCommandIds: [...state.recentCommandIds, command.commandId].slice(-state.window),
    },
    effects: [{ version, commandId: command.commandId, payload: command.payload }],
  };
}
