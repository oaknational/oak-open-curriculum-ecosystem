/**
 * The domain of an append: its types, and the guards that admit a state or a
 * command from outside the type system.
 */

/**
 * The state of an event log, as far as appending to it needs.
 *
 * @remarks
 * The events themselves are not held here: each append emits its event as an
 * effect, and the store appends the effects in order. The state holds only
 * what the next decision needs.
 *
 * - `version`: the number of events in the log, a safe integer from 0 to
 *   `Number.MAX_SAFE_INTEGER`. An empty log is at version 0.
 * - `window`: how many of the most recent appends are remembered for
 *   recognising a retry, a safe integer of at least 1.
 * - `recentCommandIds`: the command ids of the most recent appends, oldest
 *   first: distinct non-empty strings, no more of them than `window` and no
 *   more than `version`.
 *
 * An empty log remembering its last 16 appends is
 * `{ version: 0, window: 16, recentCommandIds: [] }`.
 */
export interface LogState {
  readonly version: number;
  readonly window: number;
  readonly recentCommandIds: readonly string[];
}

/**
 * A request to append one event.
 *
 * @remarks
 * - `commandId`: a non-empty string that names this command and no other. A
 *   retry resends the same command, id included.
 * - `expectedVersion`: the version of the log the command was formed against,
 *   a safe integer from 0 to `Number.MAX_SAFE_INTEGER`.
 * - `payload`: the event's content, which this unit never reads.
 */
export interface AppendCommand<P> {
  readonly commandId: string;
  readonly expectedVersion: number;
  readonly payload: P;
}

/**
 * An event as appended: its position in the log, the command that caused it,
 * and its payload. `version` is the log's version once the event is in it, so
 * the first event of a log has version 1.
 */
export interface AppendedEvent<P> {
  readonly version: number;
  readonly commandId: string;
  readonly payload: P;
}

/** Which input of a decision lies outside the domain. */
export type InvalidInput = 'state' | 'command-id' | 'expected-version';

/** A safe integer from 0 to `Number.MAX_SAFE_INTEGER`. */
function isVersion(value: unknown): value is number {
  return Number.isSafeInteger(value) && Number(value) >= 0;
}

/** A safe integer of at least 1. */
function isWindow(value: unknown): value is number {
  return Number.isSafeInteger(value) && Number(value) >= 1;
}

/** A non-empty string. */
function isCommandId(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0;
}

/**
 * Distinct command ids, at most `bound` of them. `Array.from` reads a hole as
 * `undefined`, which `every` alone would skip.
 */
function isRecentCommandIds(value: unknown, bound: number): boolean {
  if (!Array.isArray(value)) {
    return false;
  }
  const ids: readonly unknown[] = Array.from(value);
  return ids.length <= bound && ids.every(isCommandId) && new Set(ids).size === ids.length;
}

/** The fields the guards read, each of any type. */
type Fields = Partial<
  Readonly<
    Record<'version' | 'window' | 'recentCommandIds' | 'commandId' | 'expectedVersion', unknown>
  >
>;

/** The value's fields when it is an object; none when it is not. */
function fieldsOf(value: unknown): Fields {
  return typeof value === 'object' && value !== null ? value : {};
}

/** Which field of a command lies outside the domain, if one does. */
export function invalidCommandInput(value: unknown): InvalidInput | undefined {
  const { commandId, expectedVersion } = fieldsOf(value);
  if (!isCommandId(commandId)) {
    return 'command-id';
  }
  if (!isVersion(expectedVersion)) {
    return 'expected-version';
  }
  return undefined;
}

/**
 * Whether a value of any type is a {@link LogState} inside the domain.
 *
 * @remarks
 * The guard for a state loaded from a store or received from outside the type
 * system: a value it admits can be decided on as a `LogState`.
 * It admits only a state a run of decisions can reach: `version` a safe
 * integer from 0, `window` a safe integer from 1, and `recentCommandIds`
 * distinct non-empty strings, no more of them than `window` or `version`.
 *
 * @param value - The value to judge.
 * @returns `true` exactly when the value is a state inside the domain.
 */
export function isLogState(value: unknown): value is LogState {
  const { version, window, recentCommandIds } = fieldsOf(value);
  return (
    isVersion(version) &&
    isWindow(window) &&
    isRecentCommandIds(recentCommandIds, Math.min(window, version))
  );
}

/**
 * Whether a value of any type is an {@link AppendCommand} inside the domain.
 *
 * @remarks
 * The guard for a command received from outside the type system: `commandId`
 * a non-empty string and `expectedVersion` a safe integer from 0. The payload
 * is never judged.
 *
 * @param value - The value to judge.
 * @returns `true` exactly when the value is a command inside the domain.
 */
export function isAppendCommand(value: unknown): value is AppendCommand<unknown> {
  return invalidCommandInput(value) === undefined;
}
