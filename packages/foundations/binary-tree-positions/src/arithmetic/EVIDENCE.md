# Evidence: `arithmetic`

What shows that the unit `arithmetic` of
`@oaknational/foundations-binary-tree-positions` (level 2, kind relation) is
finished, quoted from real runs on 2026-12-12 and 2026-12-13 (Node 26.14.0, macOS). Each
section names the test it answers and whether that test failed.

## 1. Tests: not failed

`pnpm test` runs the unit tests (31) and the walk of the tree (3090), with no
IO:

```text
 Test Files  2 passed (2)
      Tests  3121 passed (3121)
```

- `arithmetic.unit.test.ts`: the left child, right child and parent on edge
  tables, at the 32-bit edge of the largest row (2^31 − 2 to 2^32 − 2); the
  root; the law that the parent of either child is the position it came
  from; a structured copy of a position refused by all three functions; and
  a copy of the root refused before it is taken for the root.
- `tree-walk.integration.test.ts`: every row from 0 to 1024 positions, and
  sampled positions of rows at the 32-bit edge: descent from the root
  reaches every position by the turns that name it, the root is no
  position's child and every other position is the child of exactly one, and
  climbing by `parent` from every position ends at the root.

## 2. Mutation testing: not failed

`pnpm mutate` (Stryker, vitest runner, per-test coverage, **no type
checker**) over the unit tests:

```text
File           |  total | covered | # killed | # timeout | # survived | # no cov | # errors |
All files      | 100.00 |  100.00 |       38 |         0 |          0 |        0 |        0 |
 arithmetic.ts | 100.00 |  100.00 |       38 |         0 |          0 |        0 |        0 |
```

The parent of an admitted position is always below it, so admission always
admits it: a branch of `parent` alone on admission's answer could never take
its refusal arm, and a mutant of that branch would live at runtime. All
three moves go through one function, `move`, which asks admission and names
the answer, so each mutant of that test is killed by the children, whose
answer is sometimes `absent`. `parent` passes `notAdmitted`, which makes the
refusal it would give, and so fails closed.

## 3. Seeded faults: not failed

Ten faults were applied once each to the source by a throwaway driver, the
default suite run on each, and the source restored:

```text
binary-tree-positions: control (no fault): 0 of 3121 tests failed
fault left-or-zero: child narrowed to signed 32 bits: (2 * i + k) | 0
  CAUGHT: 11 of 3121 tests failed
fault left-unsigned-shift: child narrowed to unsigned 32 bits: (2 * i + k) >>> 0
  CAUGHT: 8 of 3121 tests failed
fault child-off-by-one: child off by one: 2 * i + k - 1
  CAUGHT: 2067 of 3121 tests failed
fault right-is-left: the right child gives the left child
  CAUGHT: 2054 of 3121 tests failed
fault parent-signed-shift: parent by signed shift: (i - 1) >> 1
  CAUGHT: 6 of 3121 tests failed
fault parent-half-floor: parent as half the position: floor(i / 2)
  CAUGHT: 1036 of 3121 tests failed
fault parent-no-floor: parent with no floor: (i - 1) / 2
  CAUGHT: 1036 of 3121 tests failed
fault root-unrecognised: the root is not recognised: its parent is asked of admission
  CAUGHT: 1030 of 3121 tests failed
fault child-guard-removed: a child is asked of a value admission did not pass
  CAUGHT: 1 of 3121 tests failed
fault parent-guard-removed: a parent is asked of a value admission did not pass
  CAUGHT: 1 of 3121 tests failed
binary-tree-positions: 10 of 10 seeded faults caught
```

No fault is recorded as equivalent.

## 4. The whole row: not failed

`pnpm test:exhaustion` checks, for every position from 1 to 2^32 − 2 of the
largest row, that the position is one or two past twice its parent. It is
run by hand; no gate runs it. Its last run,
`pnpm test:exhaustion` started at 2026-12-13 00:48:13 GMT, was on a host loaded
by other work (load averages at its end: 10.92 15.60 14.20):

```text
      Tests  1 passed (1)
   Duration  634.23s (tests 100%)
real 634.44
```

## 5. The packed form, and the wrong kind in plain JavaScript: not failed

`pnpm test:e2e` packs this workspace and admission, installs both offline
into a new consumer outside the monorepo (one copy of admission, pinned to
its tarball), imports every key of the exports map under plain `node`, runs
`smoke-tests/consumer/behaviour.ts` (each documented example, the 32-bit edge
of the largest row, and every row up to 64 positions walked down from the
root and climbed back), and then runs eighteen wrong-kind calls as generated
plain JavaScript: each of the three functions given a number, a numeric
string, an object shaped like the root, an object shaped like another
position, `null` and an array.

```text
installed @oaknational/foundations-binary-tree-positions and 1 dependencies
plain node import of '.' resolved inside the consumer
behaviour: documented examples hold, the largest row is exact at the 32-bit edge, and every row up to 64 is walked and climbed
wrong-kind: 18 plain JavaScript calls refused as stated
packed-consumer smoke: passed
```

Shown to bite, each fault applied once to the built `dist/` before packing,
with both workspaces rebuilt before each:

```text
binary-tree-positions  control (no fault)                                   exit 0  passed
binary-tree-positions  dist/index.js removed                                exit 1  CAUGHT (ERR_MODULE_NOT_FOUND in import.meta.resolve)
binary-tree-positions  the parent guard removed                             exit 1  CAUGHT (AssertionError in node wrong-kind.mjs)
binary-tree-positions  the child guard removed                              exit 1  CAUGHT (AssertionError in node wrong-kind.mjs)
binary-tree-positions  parent unfloored                                     exit 1  CAUGHT (AssertionError in node behaviour.ts)
binary-tree-positions  parent by signed shift                               exit 1  CAUGHT (AssertionError in node behaviour.ts)
binary-tree-positions  child off by one                                     exit 1  CAUGHT (AssertionError in node behaviour.ts)
```

The runtime refusal costs one `#mark in value` test per call, in admission's
recogniser, and every move makes a new frozen position through admission.
The exhaustive run above took 634.23 s on a loaded host (542.27 s on an
earlier form of admission, a frozen plain object with the same mark, under a
load average about 3); the same check on bare numbers, in pull request 1228,
took 38.48 s. In throwaway spikes, freezing each admitted
value was most of the difference.

## 6. Composition: not failed

The unit imports from its own folder and from the public entry of
`@oaknational/foundations-admission`, exactly one level below, and re-exports
the types it speaks of (`Count`, `Position`). `validate-boundaries` computes
this from the stated levels and the real imports.
