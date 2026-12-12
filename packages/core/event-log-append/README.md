# @oaknational/event-log-append

A versioned, idempotent append to an event log. It is written as a pure decision,
`decide(state, command) → (state, effects)`, with the store's atomic compare-and-set as its one
stated boundary. It is a Capability Foundations unit (`workspaceClass: capability-foundations`)
of Primitive grade, in the terms of
[ADR-230](../../../docs/architecture/architectural-decisions/230-own-built-algorithm-and-data-structure-foundations.md).

## What it is for

A service that keeps a log of events uses it to append to that log safely when commands arrive
more than once or out of date. Two cases are common:

- a client resends a command after a lost acknowledgement;
- two writers race for the same log.

The unit decides; the service's store keeps the log. The unit carries no semantics of any use:
the payload is opaque to it.

## Who uses it

A service with a store that offers an atomic compare-and-set on a version. The service reads the
state, calls `decide`, and writes the decision through its store.

The store's compare-and-set is the boundary, and it is the service's, outside this unit. When a
decision is `appended`, the service stores `decision.state` and appends `decision.effects`, in one
atomic compare-and-set on the version it decided against. If the store's version has moved, the
write fails and the service reads again and forms its command again. Read, decide and write are
the service's; this unit makes no IO and holds no port. A store's failures are classified at the
service's boundary, in the service's own result type.

## The contract

```ts
decide<P>(state: LogState, command: AppendCommand<P>): Decision<P>
isLogState(value: unknown): value is LogState
isAppendCommand(value: unknown): value is AppendCommand<unknown>
```

- `LogState` is `{ version, window, recentCommandIds }`:
  - `version` is the number of events in the log;
  - `window` is how many recent appends are remembered for recognising a retry;
  - `recentCommandIds` are their ids, oldest first.
  - An empty log remembering 16 appends is `{ version: 0, window: 16, recentCommandIds: [] }`.
- `AppendCommand<P>` is `{ commandId, expectedVersion, payload }`. `expectedVersion` is the log
  version the command was formed against.
- `Decision<P>` has a `kind`, a next `state` and `effects`.
  - `appended`: the version rises by one, and the one effect is the event
    `{ version, commandId, payload }`. Its `version` is the log's version once the event is in
    it, so the first event is 1.
  - Every other kind (`duplicate`, `stale`, `exhausted`, `invalid`) returns the state it was
    given, the same object, with no effects. On `invalid` with `input: 'state'` that object is
    outside the domain, whatever its declared type, and is not a state to store.
- `isLogState` and `isAppendCommand` are the guards for a value from outside the type system: a
  state loaded from a store, or a command received over a wire. A value they admit is inside
  the domain.

TSDoc on `decide` and the guards gives the contract, the domain and each outcome; `decide`
carries an example of right use and one of misuse. The types' TSDoc
gives their fields. `src/examples.integration.test.ts` runs every example exactly as written.
`scripts/check-documented-examples.ts`, run by `pnpm lint`, refuses the workspace when an example
and its test drift apart.

### The domain, and what lies outside it

- A version, whether `state.version` or `command.expectedVersion`, is a safe integer from 0 to
  `Number.MAX_SAFE_INTEGER`.
- A window is a safe integer of at least 1.
- A command id is a non-empty string.
- `recentCommandIds` is an array of distinct command ids, no longer than the window and no
  longer than the version. These are exactly the states a run of decisions from an empty log can
  reach.

Anything else gives `invalid`, with `input` naming the input: `state`, `command-id` or
`expected-version`. That covers negative, fractional, `NaN` or infinite numbers, numbers past
`Number.MAX_SAFE_INTEGER`, and recent ids that repeat, outnumber the events, or have a hole.
`decide` never throws: a JavaScript caller that passes a value of another type, a missing field
or `null` also gets `invalid`. A TypeScript caller holding such a value as `unknown` narrows it
with `isLogState` or `isAppendCommand` first, which apply the same domain.

At the top of the domain, a current, new command against a log at `Number.MAX_SAFE_INTEGER` is
`exhausted`: the next version would leave the safe integers.

### Precedence

When more than one outcome could apply, the first in this list wins:

1. `invalid`: the state, then the command id, then the expected version. Nothing can be judged
   on an input outside the domain.
2. `duplicate`: the command id is among the recent ones, whatever its expected version.
3. `stale`: the expected version is not the log's version, behind or ahead.
4. `exhausted`: a current, new command at the top of the domain.
5. `appended`.

**Why `duplicate` wins over `stale`.**

- The case: command C, formed at version 0, is appended and raises the log to version 1. Its
  acknowledgement is lost, and C is resent unchanged, still carrying expected version 0. Both
  `duplicate` and `stale` apply.
- What `stale` would cause: the sender reads that its command was refused. A sender that then
  re-reads and forms the same intent afresh, at version 1, appends it a second time. That is the
  failure this unit exists to prevent.
- What `duplicate` tells the sender: its command is already in the log.
- The rule's warrant: a retry carries the version its own append has made stale. So for a
  remembered id, staleness is expected and says nothing about the sender's view of the log.
- What would falsify it: a use in which a sender reuses one id for two different commands on
  purpose. The misuse register below names that as outside the contract.

**Other pairs**, each named in a test in `src/decide.unit.test.ts`:

- `invalid` before `duplicate` ("refuses a malformed retry as invalid, not as a duplicate").
- Command id before expected version ("judges the command id before the expected version").
- State before command ("refuses a state with …, before judging the command").
- `stale` before `exhausted` ("reports a stale command as stale, not exhausted").

### Idempotency, and its bound

A retry is the same command sent again: the same id and the same expected version. Its payload
is not compared, because the unit never reads payloads.

**A resent command never appends twice, inside the window or out of it.** Its first append raised
the version past its expected version, so it can never again be current. The idempotency state
adds only one thing: whether the retry is told `duplicate` or `stale`.

The state holds the ids of the last `window` appends, and nothing more, so the state is bounded
by `window`. An id stays recognised for `window` appends after its own:

- A command whose id is in the window is `duplicate`, even if it carries the current version.
- A command whose id has left the window is judged on its version alone. Resent unchanged, it is
  `stale`. Re-formed with the current version, it appends again (named in a test).

## What it does not do

- **No persistence.** It holds no log. The events are effects, and the store keeps them; the
  state holds only the version, the window and the recent ids.
- **No concurrency beyond the compare-and-set.** Two writers are kept apart only by the store's
  atomic compare-and-set on the version, which is the service's. The unit does not retry, lock or
  queue.
- **No event schema.** The payload is carried, never read, validated or compared.
- **No reading of the log.** No queries, replay or projections.
- **No store and no IO.** Reading the state and writing the decision are the service's, as is
  handling its store's failures. The tests use no test doubles: every test calls `decide` or a
  guard on values.

## Why it has no dependencies

ADR-230's amendment of 25 September 2026 makes Primitive independence cover runtime, type-only
and semantic dependencies: a capability that imports the canonical Result, even for a type, is
composed. This unit depends on no peer capability, so it is a Primitive. Its `Decision` is not a
copy of Result's ok/error contract. It is a domain outcome of five kinds, four of which are
refusals that each carry the unchanged state.

Its product source imports only its own source, by a `./` path. `eslint.config.ts` applies that
rule to `src/`, test files excepted. Imports of `@oaknational/result` and `node:fs` were each
seen refused by `pnpm lint` before the rule was kept.

## Misuse register

| Misuse                                                                     | What happens                                                                                      | Do instead                                                                                      |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Reusing a command id for a different command                               | `duplicate` while the id is in the window; the new payload is never appended                      | Give every command its own id                                                                   |
| Retrying with a re-read version instead of resending the identical command | Inside the window: `duplicate`. Outside: appends again                                            | Resend the identical command; re-form only after `stale` or a failed compare-and-set            |
| Publishing `effects` without checking `kind`                               | Nothing is published wrongly, since only `appended` carries effects, but a refusal goes unnoticed | Branch on `kind`                                                                                |
| Writing a decision's state without the compare-and-set                     | A concurrent append is overwritten                                                                | Write through the store's compare-and-set on the version decided against                        |
| Building a state by hand or loading it unchecked                           | A state outside the domain is `invalid` (`input: 'state'`), and nothing appends                   | Start from the empty state; store what decisions return; admit a loaded state with `isLogState` |
| A window too small for the retry horizon                                   | Late retries are told `stale`, not `duplicate`. They still never append twice                     | Size `window` to how long senders retry                                                         |

## Commands

From this workspace:

- `pnpm test`: the unit, integration and behavioural tests against the source.
- `pnpm test:e2e`: the packed-consumer smoke, `smoke-tests/packed-consumer.smoke.ts`. It packs the
  built package and installs it into a temporary directory outside the monorepo. Plain `node`
  then imports it through its exports map and finds a deep import refused, and `tsc` type-checks
  a TypeScript consumer against the installed declarations. Last, the same behavioural file,
  `src/behaviour.integration.test.ts`, runs against the installed package. It needs
  `pnpm build` first; turbo's `test:e2e` depends on `build`.
  - The smoke runs a feature suite on purpose. The testing strategy keeps smoke checks to the
    artefact; this unit is held also to the delivered form behaving as the source does, so the
    behavioural file runs against both.
  - [`mutation-evidence/packed-red-proof.md`](mutation-evidence/packed-red-proof.md) records each
    check failing when the built package, not the source, is broken.
- `pnpm lint`: ESLint, then the documented-examples check.
- `pnpm mutate`: Stryker over the whole source, with the TypeScript checker. The score is
  evidence, not a gate. Runs and dispositions are banked in `mutation-evidence/`.
