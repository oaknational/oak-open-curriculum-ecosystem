# Mutation dispositions: `@oaknational/binary-tree-indices`

Mutants are killed by tests that describe the public behaviour, never by
tests aimed at a mutant. The score is evidence, never a target, and
`stryker.config.mjs` sets no break threshold.

## Run provenance

- Date: 2026-12-11, on Node 26.14.0. Stryker `@stryker-mutator/core` 10.1.1
  with the vitest runner and the TypeScript checker, configured by
  `stryker.config.mjs` and run by `pnpm mutate`.
- Log: `run.log.txt`. Report of record: `report.json` (its `projectRoot`
  written as `<repo-root>/...`). The HTML report is not banked; Stryker
  regenerates it from the JSON.
- Mutated: `src/index.ts`; `src/outcomes.ts` holds types only and yields no
  mutants. Tests: `src/index.unit.test.ts`, 61 tests.
- Result: **64 mutants: 41 killed, 0 survived, 0 timed out, 0 without
  coverage, 23 compile errors.** Mutation score 100.00.

## Survivors

None.

## Compile errors: 23, none needing a test

The TypeScript checker rejected 23 mutants before any test ran. Each is a
program that cannot be built, so no caller can observe it: the outcome
types make it unrepresentable. They fall into four kinds.

| Kind                                                     | Mutants | Locations in `src/index.ts` (line:column)                       | Why it cannot compile                                                                                      |
| -------------------------------------------------------- | ------- | --------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `BlockStatement`: a function body emptied to `{}`        | 6       | 62:54, 66:69, 82:65, 122:72, 161:73, 198:70                     | TS2355: each function declares a return type that excludes `undefined`, so an empty body does not compile. |
| `ObjectLiteral`: an outcome emptied to `{}`              | 5       | 63:10, 83:31, 83:69, 201:20, 201:39                             | TS2739 and TS2322: every outcome needs its `kind` (and `reason` or `index`), so `{}` is not an outcome.    |
| `StringLiteral`: a `kind` or reason emptied to `""`      | 9       | 63:18, 68:21, 71:21, 74:21, 77:21, 83:39, 83:77, 201:28, 201:47 | TS2322 and TS2345: `kind` and `reason` are closed unions of literals, and `""` is not a member.            |
| `LogicalOperator`: `admit(...) ?? answer` turned to `&&` | 3       | 123:10, 162:10, 200:5                                           | TS2322: `&&` can yield `undefined` (from `admit`), which is not in `ChildOutcome` or `ParentOutcome`.      |

The `LogicalOperator` row is the one with a behavioural reading: the mutant
would answer only for rejected inputs. It is refused by the declared return
types, which is the reason the unit's outcomes are closed unions.
