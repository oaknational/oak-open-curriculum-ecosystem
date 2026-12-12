# Mutation survivor dispositions: `@oaknational/event-log-append`

The method is the one in
[development-practice.md §Mutation testing — method and tooling](../../../../docs/governance/development-practice.md#mutation-testing--method-and-tooling).
A mutant is killed by a test that describes the public contract, never by a test aimed at the
mutant. Every survivor is killed or given a written disposition. The score is evidence, never a
gate (`thresholds.break: null`).

## Runs

Both runs were made on 2026-12-11 with `@stryker-mutator/core` 10.1.1, over the same source.

| Run                                              | Command                                              | Log                                                          | Mutants | Killed | Survived | Compile errors |
| ------------------------------------------------ | ---------------------------------------------------- | ------------------------------------------------------------ | ------- | ------ | -------- | -------------- |
| With the TypeScript checker (the configured run) | `pnpm mutate`                                        | [`run.log.txt`](run.log.txt)                                 | 122     | 62     | 0        | 60             |
| Without the checker (tests alone)                | `pnpm exec stryker run stryker.nochecker.config.mjs` | [`run-without-checker.log.txt`](run-without-checker.log.txt) | 122     | 122    | 0        | 0              |

`report.json` is the configured run's report. The HTML projection is not banked, because it can
be regenerated from the json.

The second run's config was a temporary file beside `stryker.config.mjs`, deleted after the run.
It held:

```js
import config from './stryker.config.mjs';

export default {
  ...config,
  plugins: ['@stryker-mutator/vitest-runner'],
  checkers: [],
  reporters: ['clear-text', 'progress', 'json'],
  jsonReporter: { fileName: 'mutation-evidence/report-without-checker.json' },
};
```

## Survivors

None. No mutant survived either run, so no disposition is owed.

An earlier run without the checker had one survivor. It replaced the object test in the domain's
field reader (`typeof value === 'object' && value !== null`) with `true`. Nothing in the tests
passed `undefined` to a guard, and `undefined` is the value a store read that finds nothing
gives. Each guard's table of refused values gained an `undefined` row, which kills it.

## Compile errors

The configured run marks 60 mutants as compile errors. The TypeScript checker refused each one
before any test ran, so Stryker counts them in neither the killed nor the survived column.
`run.log.txt` and `report.json` give each one's reason. By file and mutator:

| File             | Mutators (count)                                                                     |
| ---------------- | ------------------------------------------------------------------------------------ |
| `decide.ts` (31) | block statement 2, boolean 1, conditional 5, object 8, string 7, array 6, equality 2 |
| `domain.ts` (29) | block statement 9, logical 4, conditional 8, equality 3, string 4, boolean 1         |

They fall into three kinds:

- A returned outcome, or one of its fields, replaced by a value its declared type refuses.
  Examples: `kind: ""`, `input: ""`, `effects: ["Stryker was here"]`, and `{}`.
- A function body emptied when the function must return a value.
- A guard over an `unknown` value removed or weakened, so that the code after it no longer
  type-checks. Examples: the type predicates' `typeof` tests, and the object test in the field
  reader.

The guards in the third kind are what protect JavaScript callers and deserialised data, which
the type checker never sees at runtime. So the checker's refusal is not taken as evidence for
them.

The second run settles it. It mutates the same 122 sites with the checker off, so every one of
these mutants runs against the tests, and the tests kill all 122. No mutant here is protected
only by the type system.
