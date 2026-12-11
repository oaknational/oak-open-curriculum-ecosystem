# Evidence: `@oaknational/binary-tree-indices`

What shows that BinaryTreeIndices meets the Capability Foundations stage 0
regime, quoted from real runs on 2026-12-11 (Node 26.14.0, macOS). Each
section answers one of the stage's failure tests, and says whether it
failed. The unit claims stage 0 under that regime only.

Status at the pause of 2026-12-11: after the runs below, two tests changed.
The tree walk's first test became a check that every position but the root
is the child of exactly one position, and the E2E test stopped pinning
counts (example count and the walk's test count). The seeded-fault log and
the quoted E2E output predate those edits and are to be re-run
(`pnpm seeded-faults`, `pnpm test:e2e`) before review. The mutation run is
unaffected: its tests, `src/index.unit.test.ts`, did not change.

## 1. Seeded faults and mutation testing: not failed

### Seeded faults

`pnpm seeded-faults` applies 15 faults, one at a time, to a copy of the
workspace and runs the default suite on each. A fault counts as caught only
when tests fail and report their failure; a crash or a hang cut off by the
harness counts as escaped. The full log, with up to 20 failing test names per
fault, is [`mutation-evidence/seeded-faults.log.txt`](mutation-evidence/seeded-faults.log.txt).
Its outcome lines:

```text
control (no fault): 0 of 2134 tests failed
fault left-or-zero: left child narrowed to signed 32 bits: (2 * i + 1) | 0
  CAUGHT: 14 of 2134 tests failed
fault left-unsigned-shift: left child narrowed to unsigned 32 bits: (2 * i + 1) >>> 0
  CAUGHT: 6 of 2134 tests failed
fault left-off-by-one: left child off by one: 2 * i
  CAUGHT: 1040 of 2134 tests failed
fault right-or-zero: right child narrowed to signed 32 bits: (2 * i + 2) | 0
  CAUGHT: 15 of 2134 tests failed
fault right-unsigned-shift: right child narrowed to unsigned 32 bits: (2 * i + 2) >>> 0
  CAUGHT: 8 of 2134 tests failed
fault right-is-left: right child gives the left child: 2 * i + 1
  CAUGHT: 1032 of 2134 tests failed
fault parent-signed-shift: parent by signed shift: (i - 1) >> 1
  CAUGHT: 6 of 2134 tests failed
fault parent-half-floor: parent as half the position: Math.floor(i / 2)
  CAUGHT: 1036 of 2134 tests failed
fault parent-no-floor: parent with no floor: (i - 1) / 2
  CAUGHT: 1036 of 2134 tests failed
fault index-coerced: a non-number position is coerced before the integer check: Number(i)
  CAUGHT: 4 of 2134 tests failed
fault length-coerced: a non-number length is coerced before the integer check: Number(n)
  CAUGHT: 4 of 2134 tests failed
fault child-bound-removed: bound check removed: a child is never absent
  CAUGHT: 1040 of 2134 tests failed
fault length-bound-removed: bound check removed: a length past 2^32 - 1 is admitted
  CAUGHT: 2 of 2134 tests failed
fault index-bound-removed: bound check removed: a position not below the length is admitted
  CAUGHT: 5 of 2134 tests failed
fault negative-index-admitted: bound check removed: a negative position is admitted
  CAUGHT: 1 of 2134 tests failed
15 of 15 seeded faults caught
escaped: none
```

The 32-bit narrowings are the faults the regime names. They are caught by
the named edge tests, for example under `left-unsigned-shift`:

```text
    - src/index.unit.test.ts > leftChild index 2^31 of the largest tree has no left child: 2^32 + 1 is past the length
    - src/index.unit.test.ts > leftChild index 2^31 + 1 of the largest tree has no left child
    - src/index.unit.test.ts > leftChild index 2^32 - 2, the last index of the largest tree, has no left child
```

and under `parent-signed-shift`:

```text
    - src/index.unit.test.ts > parent index 2^31 of the largest tree has parent 2^30 - 1
    - src/index.unit.test.ts > parent index 2^31 + 1 of the largest tree has parent 2^30
    - src/index.unit.test.ts > parent index 2^32 - 2, the last index of the largest tree, has parent 2^31 - 2
```

### Mutation testing

`pnpm mutate` (Stryker 10.1.1, vitest runner, TypeScript checker; log
[`mutation-evidence/run.log.txt`](mutation-evidence/run.log.txt)):

```text
File      |  total | covered | # killed | # timeout | # survived | # no cov | # errors |
All files | 100.00 |  100.00 |       41 |         0 |          0 |        0 |       23 |
 index.ts | 100.00 |  100.00 |       41 |         0 |          0 |        0 |       23 |
```

No mutant survived. The 23 errors are mutants the TypeScript checker
refused to compile; each is listed with its reason in
[`mutation-evidence/survivor-dispositions.md`](mutation-evidence/survivor-dispositions.md).

## 2. Smallness: not failed

Four runtime exports and four types; `src/index.ts` holds 36 lines of code
(the rest is TSDoc), and `src/outcomes.ts` holds only types.

| Export or helper | Lines in `src/index.ts` | Lines |
| ---------------- | ----------------------- | ----- |
| `MAXIMUM_LENGTH` | 60                      | 1     |
| `rejected`       | 62-64                   | 3     |
| `admit`          | 66-80                   | 15    |
| `child`          | 82-84                   | 3     |
| `leftChild`      | 122-124                 | 3     |
| `rightChild`     | 161-163                 | 3     |
| `parent`         | 198-203                 | 6     |

Every path, and a test in `src/index.unit.test.ts` that names it:

| Path                                 | Named test                                                                                                                 |
| ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| length not an integer (number)       | `length admission > length fractional 1.5 is not an integer` (and NaN, Infinity, -Infinity)                                |
| length not an integer (not a number) | `values that are not numbers, from untyped callers > the string "3" as a length is not an integer` (and 4 more)            |
| length out of range                  | `length admission > length 2^32, one past the bound is out of range` (and 2^53, -1)                                        |
| length at its bounds                 | `length admission > length 0 is admitted: ...`, `length 2^32 - 1 is admitted`                                              |
| index not an integer                 | `index admission > index fractional 0.5 is not an integer` (and NaN, Infinity, -Infinity; and non-number rows)             |
| index out of range                   | `index admission > index -1 in a tree of 4 is out of range` (and equal to, past the length; 2^32 - 1)                      |
| admission order                      | `admission order > ...` (three tests, each over all three functions)                                                       |
| `child`: present                     | `leftChild > index 0 in a tree of 2 has left child 1`; `rightChild > index 0 in a tree of 3 has right child 2`             |
| `child`: absent                      | `leftChild > index 0 in a tree of 1 has no left child: ...`; `rightChild > index 0 in a tree of 2 has no right child: ...` |
| `parent`: root                       | `parent > the root, index 0, has no parent`; `parent > negative zero is the root`                                          |
| `parent`: left child's parent        | `parent > index 1, a left child, has parent 0`                                                                             |
| `parent`: right child's parent       | `parent > index 2, a right child, has parent 0`                                                                            |
| the 32-bit edge                      | `leftChild`, `rightChild` and `parent` at 2^31 - 2, 2^31 - 1, 2^31, 2^31 + 1, 2^32 - 2 in the largest tree                 |
| the inverse law                      | `inverse laws > the parent of each child of %i, as the child functions give it, is that index`                             |

The import boundary (source may import only from its own directory) is an
ESLint rule entry in `import-boundary.ts`, run by `pnpm lint`. Its lawful and
forbidden cases run in `tests/import-boundary.unit.test.ts`: one lawful
import, and refusals of another core package, a Node built-in, an npm
package, two climbing paths, a type-only import and a re-export.

## 3. Behaviour against the source and the packed package: not failed

The same file, `tests/tree-walk.integration.test.ts`, runs against the
source in `pnpm test`, and against the packed package installed outside the
monorepo in `e2e-tests/packed-package.e2e.test.ts`.

Against the source (`vitest run tests/tree-walk.integration.test.ts`):

```text
 Test Files  1 passed (1)
      Tests  2065 passed (2065)
   Duration  1.85s (tests 99%, import 1%)
```

Against the packed package (`pnpm test:e2e`):

```text
 ✓ e2e-tests/packed-package.e2e.test.ts > the packed package, installed outside the monorepo > ships documented examples for its exports 1ms
 ✓ e2e-tests/packed-package.e2e.test.ts > the packed package, installed outside the monorepo > type-checks every documented example against the installed declarations 778ms
 ✓ e2e-tests/packed-package.e2e.test.ts > the packed package, installed outside the monorepo > runs every documented example under plain node, each holding its documented result 57ms
 ✓ e2e-tests/packed-package.e2e.test.ts > the packed package, installed outside the monorepo > passes the tree walk with the installed package as the code under test 2317ms
      Tests  4 passed (4)
   Duration  3.38s (tests 100%)
$ node smoke-tests/packed-consumer.smoke.ts
installed oaknational-binary-tree-indices-0.0.0-development.tgz into the consumer
plain node import of '.' resolved inside the consumer
runtime exports: MAXIMUM_LENGTH, leftChild, parent, rightChild
packed-consumer smoke: passed
```

The E2E test asserts the packed walk's own count, `Tests 2065 passed (2065)`.
It also type-checks and runs all 16 TSDoc examples from the installed
declarations.

Shown to bite, by breaking the built artefact and re-running the E2E test.
With `Math.floor((index - 1) / 2)` replaced by `(index - 1) >> 1` in
`dist/index.js`, a documented example and the packed walk failed:

```text
 ❯ e2e-tests/packed-package.e2e.test.ts (4 tests | 2 failed) 3563ms
     × runs every documented example under plain node, each holding its documented result 61ms
     × passes the tree walk with the installed package as the code under test 2601ms
+   actual: { kind: 'parent', index: -2 },
+   expected: { kind: 'parent', index: 2147483646 },
 FAIL  tests/tree-walk.integration.test.ts > a tree of 4294967294 nodes, on sampled positions > climbing by the parent function from each sampled position passes through its ancestors and ends at the root
 FAIL  tests/tree-walk.integration.test.ts > a tree of 4294967295 nodes, on sampled positions > climbing by the parent function from each sampled position passes through its ancestors and ends at the root
```

With `dist/outcomes.d.ts` removed before packing, the examples' type-check
failed:

```text
     × type-checks every documented example against the installed declarations 742ms
.../dist/index.d.ts(23,50): error TS2307: Cannot find module './outcomes.js' or its corresponding type declarations.
```

## 4. Only the stated boundary is faked: not applicable

BinaryTreeIndices is pure arithmetic with no boundary; nothing is faked.

## 5. Timings: not failed

Exhaustion of `parent` over every position of the largest tree
(`pnpm test:exhaustion`, run by hand, outside `pnpm check`):

```text
 ✓ exhaustion/parent-exhaustion.unit.test.ts > parent, over every position of the largest tree > every position from 1 to 2^32 - 2 has a parent whose child it is 50844ms
      Tests  1 passed (1)
   Duration  50.99s (tests 100%)
```

An earlier run of the same check, on a host loaded by other lanes, took
95.83 s.

The workspace's own tasks, each run alone with `/usr/bin/time -p` (other
lanes were running on the host: load average 36):

```text
pnpm test        real 2.37   (Test Files 3 passed, Tests 2134 passed)
pnpm lint        real 2.88
pnpm type-check  real 0.69
pnpm test:e2e    E2E Duration 3.38s, then the smoke
```

`pnpm check` wall time and CI times are in the pull request body.
