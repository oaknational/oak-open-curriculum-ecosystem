/**
 * A versioned, idempotent append to an event log: a pure decision, and the
 * guards that admit a state or a command from outside the type system.
 *
 * @packageDocumentation
 */

export { decide } from './decide.js';
export type { Decision } from './decide.js';
export { isAppendCommand, isLogState } from './domain.js';
export type { AppendCommand, AppendedEvent, InvalidInput, LogState } from './domain.js';
