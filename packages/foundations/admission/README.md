# Admission

Level 1 of `packages/foundations`: bricks that take raw values from any
caller and either admit them, as values only admission can make, or refuse
them with a reason, in a stated order. The workspace's level and the kind of
each unit are stated in `package.json`, under `capabilityFoundations`.

## Units

| Unit                 | Kind      | What it does                                                                                     |
| -------------------- | --------- | ------------------------------------------------------------------------------------------------ |
| `count-and-position` | admission | Admits a count from 0 to 2^32 − 1, and a position below an admitted count, or refuses each value |

A count and a position are one unit because a position's law, "a whole
number below the count", cannot be stated without an admitted count, and a
unit at level 1 imports from its own folder only.

## Who uses it

Code that holds a row of up to 2^32 − 1 items and needs to know a length and
a place in it are sound before it does arithmetic on them: the binary tree's
positions (`@oaknational/foundations-binary-tree-positions`), and through it
a heap.

## What it promises

- `admitCount(raw)` admits any whole number from 0 to 2^32 − 1. Negative zero
  is admitted as 0. Every other value is refused: one that is not a whole
  number (a string, `NaN`, an infinity, a fraction, any object) as
  `count-not-whole`, then a whole number out of range as `count-out-of-range`.
- `admitPosition(raw, count)` refuses a count that `admitCount` did not make
  as `count-not-admitted`, then a value that is not a whole number as
  `position-not-whole`, then a whole number below 0 or not below the count as
  `position-out-of-range`. Otherwise it admits the position, which keeps the
  count it was admitted within.
- `isCount` and `isPosition` recognise, at runtime, exactly the values
  admission made. A count or position is a frozen object of a class that is
  not exported, carrying a private mark that is true only when admission made
  it with a key no other module holds; the constructor reached through an
  admitted value makes nothing these recognise. They hold the class's
  recogniser as it was when the module loaded, so a property set later on
  that class changes nothing. A number, a lookalike object
  or a structured copy is not recognised, and does not compile where a
  `Count` or `Position` is asked for.

## What it does not do

- It does not hold items. A count and a position are numbers proven sound;
  storage is another unit's.
- It does not admit a position independent of a count.
- It does not survive being installed twice. Two installed copies make two
  sets of values, and each copy recognises only its own. A consumer installs
  one copy; the packed-consumer smoke proves the packed form does.

## Misuse register

| Misuse                                     | What happens                                       |
| ------------------------------------------ | -------------------------------------------------- |
| A number where a `Count` is asked for      | Does not compile; at runtime, `count-not-admitted` |
| An object shaped like a count or position  | Does not compile; at runtime, not recognised       |
| A string, `NaN`, an infinity or a fraction | Refused as not whole                               |
| A count above 2^32 − 1, or below 0         | Refused as out of range                            |
| A position equal to or past its count      | Refused as out of range                            |

## Proof

`src/count-and-position/EVIDENCE.md` records the tests, the mutation run,
the seeded faults, the exhaustive run and the smoke, with their results.

- `pnpm test`: the unit tests.
- `pnpm test:exhaustion`: every whole number of the range, outside the fast
  run. It is run by hand, no gate runs it, and `EVIDENCE.md` records its last
  run.
- `pnpm test:e2e`: the packed-consumer smoke, with the wrong-kind cases in
  plain JavaScript.
- `pnpm mutate`: the mutation run, with no type checker, so every mutant
  meets the tests at runtime.
