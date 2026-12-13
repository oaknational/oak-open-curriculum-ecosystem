# Evidence: `count-and-position`

What shows that the unit `count-and-position` of
`@oaknational/foundations-admission` (level 1, kind admission) is finished,
quoted from real runs on 2026-12-12 and 2026-12-13 (Node 26.14.0, macOS). Each section names
the test it answers and whether that test failed.

## 1. Tests: not failed

`pnpm test` runs the two unit test files of the folder, with no IO:

```text
 Test Files  2 passed (2)
      Tests  66 passed (66)
```

Every path, and the tests that name it:

| Path                                    | Tests                                                                                                                                        |
| --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| a count admitted, at both bounds        | `admitCount: what is admitted > admits %i and keeps its value` (0 to 2^32−1, across the 32-bit edge)                                         |
| negative zero admitted as 0             | `admits negative zero as zero`; `admits negative zero as position zero`                                                                      |
| a count not whole                       | `refuses %s as not a whole number` (fractions, NaN, infinities, a string, a bigint, a boolean, null, undefined, a boxed number, a lookalike) |
| a count out of range                    | `refuses %s as out of range` (−1, −(2^32), 2^32, 2^53)                                                                                       |
| a position within a count               | `admits %i within a count of %i, keeping both`, across the 32-bit edge                                                                       |
| a count admission did not make          | `refuses a copy of a count as not admitted`                                                                                                  |
| a position not whole, or out of range   | `refuses %s as not a whole number`; `refuses %s as out of range`                                                                             |
| the order of the refusals               | `tests the count before the position`                                                                                                        |
| only admission makes a count, position  | `isCount` / `isPosition`: lookalike objects, structured copies, refusals                                                                     |
| an admitted value cannot be changed     | `is frozen` (count and position)                                                                                                             |
| the constructor reached through a value | `does not recognise a count made by the constructor of an admitted one` (and position)                                                       |
| the recogniser replaced on that class   | `keeps refusing a lookalike after the recogniser on the class is replaced` (count and position)                                              |

## 2. Mutation testing: not failed

`pnpm mutate` (Stryker, vitest runner, per-test coverage, **no type
checker**): every mutant is run against the tests, so none is set aside
because the compiler would refuse it.

```text
File         |  total | covered | # killed | # timeout | # survived | # no cov | # errors |
All files    | 100.00 |  100.00 |       90 |         0 |          0 |        0 |        0 |
 count.ts    | 100.00 |  100.00 |       43 |         0 |          0 |        0 |        0 |
 position.ts | 100.00 |  100.00 |       47 |         0 |          0 |        0 |        0 |
```

Nothing in the unit runs when the module loads but the making of two keys
and the binding of `isCount` and `isPosition` to their classes' recognisers:
every outcome is made where it is returned, and an admitted value is a
frozen instance of a class whose private mark records whether admission's
key made it. Wholeness is one test, `isWholeNumber`, which is
`Number.isInteger` (false for anything that is not a number) narrowing the
type.

## 3. Seeded faults: not failed

Seventeen faults were applied once each to the source by a throwaway driver,
the default suite run on each, and the source restored. A fault counts as
caught only when tests fail.

```text
admission: control (no fault): 0 of 66 tests failed
fault coerced-input: a non-number is coerced before the whole-number test: Number(raw)
  CAUGHT: 7 of 66 tests failed
fault count-upper-bound-removed: a count past 2^32 - 1 is admitted
  CAUGHT: 2 of 66 tests failed
fault count-upper-bound-narrowed: the largest count narrowed to signed 32 bits: 2^31 - 1
  CAUGHT: 9 of 66 tests failed
fault count-negative-admitted: a negative count is admitted
  CAUGHT: 3 of 66 tests failed
fault negative-zero-kept: negative zero is kept, not admitted as 0
  CAUGHT: 1 of 66 tests failed
fault count-recognised-by-shape: a count is recognised by its shape, not its mark
  CAUGHT: 6 of 66 tests failed
fault count-mark-without-key: a count made without admission's key is marked as admitted
  CAUGHT: 1 of 66 tests failed
fault count-not-frozen: an admitted count is left unfrozen
  CAUGHT: 1 of 66 tests failed
fault position-count-unchecked: a position is admitted within a count admission did not pass
  CAUGHT: 2 of 66 tests failed
fault position-bound-removed: a position not below the count is admitted
  CAUGHT: 5 of 66 tests failed
fault position-bound-off-by-one: a position equal to the count is admitted
  CAUGHT: 4 of 66 tests failed
fault position-negative-admitted: a negative position is admitted
  CAUGHT: 1 of 66 tests failed
fault position-recognised-by-shape: a position is recognised by its shape, not its mark
  CAUGHT: 4 of 66 tests failed
fault position-mark-without-key: a position made without admission's key is marked as admitted
  CAUGHT: 1 of 66 tests failed
fault count-recogniser-read-late: isCount reads the recogniser from the class at each call
  CAUGHT: 1 of 66 tests failed
fault position-recogniser-read-late: isPosition reads the recogniser from the class at each call
  CAUGHT: 1 of 66 tests failed
fault refusal-order-swapped: the wholeness of the position is tested before the count
  CAUGHT: 1 of 66 tests failed
admission: 17 of 17 seeded faults caught
```

No fault is recorded as equivalent. The coerced input, which the types
forbid, is caught at runtime by the refusal tables.

## 4. The whole range: not failed

`pnpm test:exhaustion` admits every whole number from 0 to 2^32 − 2 as a
count and as a position of the largest count, and checks that each is kept
as itself; 2^32 − 1 is the largest count itself. It is run by hand; no gate
runs it. Its last run,
`pnpm test:exhaustion` started at 2026-12-13 01:32:53 GMT, was on a host loaded
by other work (load averages at its end: 23.08 20.47 16.35):

```text
      Tests  1 passed (1)
   Duration  300.76s (tests 100%)
real 301.25
```

## 5. The packed form, and the wrong kind in plain JavaScript: not failed

`pnpm test:e2e` packs the built workspace, installs it offline into a new
consumer outside the monorepo, imports every key of its exports map under
plain `node`, runs `smoke-tests/consumer/behaviour.ts` (each documented
example with its stated result), and then runs ten wrong-kind calls as
generated plain JavaScript, with no type and no cast in the way:

```text
installed @oaknational/foundations-admission and 0 dependencies
plain node import of '.' resolved inside the consumer
behaviour: every documented example holds against the installed package
wrong-kind: 10 plain JavaScript calls refused as stated
packed-consumer smoke: passed
```

Shown to bite, each fault applied once to the built `dist/` before packing,
with both workspaces rebuilt before each:

```text
admission              control (no fault)                                   exit 0  passed
admission              dist/index.js removed                                exit 1  CAUGHT (ERR_MODULE_NOT_FOUND in import.meta.resolve)
admission              a count recognised by its shape                      exit 1  CAUGHT (AssertionError in node behaviour.ts)
admission              a count made without admission's key is marked       exit 1  CAUGHT (AssertionError in node behaviour.ts)
admission              isCount reads the recogniser from the class at each call exit 1  CAUGHT (AssertionError in node behaviour.ts)
admission              a non-number coerced before the whole-number test    exit 1  CAUGHT (AssertionError in node behaviour.ts)
admission              a position equal to the count admitted               exit 1  CAUGHT (AssertionError in node behaviour.ts)
```

## 6. Composition: not failed

The unit imports only from its own folder. `validate-boundaries` computes
this from the stated level and the real imports, and the workspace's lint
config refuses any other import in the editor.
