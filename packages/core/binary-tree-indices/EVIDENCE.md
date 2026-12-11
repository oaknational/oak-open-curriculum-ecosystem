# Evidence: `@oaknational/binary-tree-indices`

What shows that BinaryTreeIndices meets the Capability Foundations stage 0
regime, quoted from real runs on 2026-12-11 (Node 26.14.0, macOS). Each
section answers one of the stage's failure tests, and says whether it
failed. The unit claims stage 0 under that regime only.

## 1. Seeded faults and mutation testing: not failed

### Seeded faults

Fifteen faults were applied once, one at a time, to a copy of the workspace
by a throwaway driver, and the default suite was run on each. The driver is
not kept: a standing script that copies and alters the code is not a check
the repository runs. A fault counts as caught only when tests fail and report
their failure; a crash or a hang counts as escaped. The full log, with up to
20 failing test names per fault, is
[`mutation-evidence/seeded-faults.log.txt`](mutation-evidence/seeded-faults.log.txt).
Its outcome lines:

```text
control (no fault): 0 of 2117 tests failed
fault left-or-zero: left child narrowed to signed 32 bits: (2 * i + 1) | 0
  CAUGHT: 14 of 2117 tests failed
fault left-unsigned-shift: left child narrowed to unsigned 32 bits: (2 * i + 1) >>> 0
  CAUGHT: 6 of 2117 tests failed
fault left-off-by-one: left child off by one: 2 * i
  CAUGHT: 1040 of 2117 tests failed
fault right-or-zero: right child narrowed to signed 32 bits: (2 * i + 2) | 0
  CAUGHT: 15 of 2117 tests failed
fault right-unsigned-shift: right child narrowed to unsigned 32 bits: (2 * i + 2) >>> 0
  CAUGHT: 8 of 2117 tests failed
fault right-is-left: right child gives the left child: 2 * i + 1
  CAUGHT: 1032 of 2117 tests failed
fault parent-signed-shift: parent by signed shift: (i - 1) >> 1
  CAUGHT: 7 of 2117 tests failed
fault parent-half-floor: parent as half the position: Math.floor(i / 2)
  CAUGHT: 1037 of 2117 tests failed
fault parent-no-floor: parent with no floor: (i - 1) / 2
  CAUGHT: 1037 of 2117 tests failed
fault index-coerced: a non-number position is coerced before the integer check: Number(i)
  ESCAPED: 0 of 2117 tests failed
fault length-coerced: a non-number length is coerced before the integer check: Number(n)
  ESCAPED: 0 of 2117 tests failed
fault child-bound-removed: bound check removed: a child is never absent
  CAUGHT: 1040 of 2117 tests failed
fault length-bound-removed: bound check removed: a length past 2^32 - 1 is admitted
  CAUGHT: 2 of 2117 tests failed
fault index-bound-removed: bound check removed: a position not below the length is admitted
  CAUGHT: 4 of 2117 tests failed
fault negative-index-admitted: bound check removed: a negative position is admitted
  CAUGHT: 1 of 2117 tests failed
13 of 15 seeded faults caught
escaped: index-coerced, length-coerced
```

Disposition of the two escapes: equivalent over the declared domain. Both
replace `Number.isInteger(x)` with `Number.isInteger(Number(x))`. The
parameters are typed `number`, and `Number(x)` is `x` for every number
(`NaN` and `-0` included), so on every input the contract admits the faulted
code returns what the unit returns. They differ only for a non-number, which
TypeScript refuses at compile time; that refusal is the compiler's to prove,
and the unit has no test of types.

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
[`mutation-evidence/run.log.txt`](mutation-evidence/run.log.txt)), over the
52 tests of `src/index.unit.test.ts`:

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

| Path                           | Named test                                                                                                                 |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| length not an integer          | `length admission > length fractional 1.5 is not an integer` (and NaN, Infinity, -Infinity)                                |
| length out of range            | `length admission > length 2^32, one past the bound is out of range` (and 2^53, -1)                                        |
| length at its bounds           | `length admission > length 0 is admitted: ...`, `length 2^32 - 1 is admitted`                                              |
| index not an integer           | `index admission > index fractional 0.5 is not an integer` (and NaN, Infinity, -Infinity)                                  |
| index out of range             | `index admission > index -1 in a tree of 4 is out of range` (and equal to, past the length; 2^32 - 1)                      |
| admission order                | `admission order > ...` (three tests, each over all three functions)                                                       |
| `child`: present               | `leftChild > index 0 in a tree of 2 has left child 1`; `rightChild > index 0 in a tree of 3 has right child 2`             |
| `child`: absent                | `leftChild > index 0 in a tree of 1 has no left child: ...`; `rightChild > index 0 in a tree of 2 has no right child: ...` |
| `parent`: root                 | `parent > the root, index 0, has no parent`; `parent > negative zero is the root`                                          |
| `parent`: left child's parent  | `parent > index 1, a left child, has parent 0`                                                                             |
| `parent`: right child's parent | `parent > index 2, a right child, has parent 0`                                                                            |
| the 32-bit edge                | `leftChild`, `rightChild` and `parent` at 2^31 - 2, 2^31 - 1, 2^31, 2^31 + 1, 2^32 - 2 in the largest tree                 |
| the inverse law                | `inverse laws > the parent of each child of %i, as the child functions give it, is that index`                             |

The import boundary (source may import only from its own directory) is an
ESLint rule entry in `eslint.config.ts`, applied to `src/` by `pnpm lint`,
which the gate runs. That it refuses a forbidden import was shown once by a
negative control and is not a standing test: a throwaway
`src/negative-control.ts` importing `node:fs`, a `..` path and `./index.js`
was linted, then removed. The lawful `./index.js` import passed, and:

```text
<workspace>/src/negative-control.ts
  2:1   error  'node:fs' import is restricted from being used by a pattern. BinaryTreeIndices is a Primitive with no runtime dependencies: its source imports only from its own directory, by a ./ path                              no-restricted-imports
  3:1   error  '../binary-tree-indices/src/index.js' import is restricted from being used by a pattern. BinaryTreeIndices is a Primitive with no runtime dependencies: its source imports only from its own directory, by a ./ path  no-restricted-imports
  3:32  error  Unable to resolve path to module '../binary-tree-indices/src/index.js'                                                                                                                                                import-x/no-unresolved

✖ 3 problems (3 errors, 0 warnings)
eslint exit=1
```

## 3. Behaviour against the source, and the packed form: not failed

The behavioural test, `tests/tree-walk.integration.test.ts`, runs against
the source in `pnpm test`, through the unit's public entry only
(`vitest run tests/tree-walk.integration.test.ts`):

```text
 Test Files  1 passed (1)
      Tests  2065 passed (2065)
   Duration  1.84s (tests 99%, import 1%)
```

The packed form is proven by one smoke, `pnpm test:e2e`, which packs the
built workspace (a separate build step makes it), installs the tarball
offline into a consumer outside the monorepo, reads the installed exports
map and imports every key under plain `node`, checking that each resolves
inside the consumer. It holds no behaviour:

```text
$ node smoke-tests/packed-consumer.smoke.ts
installed oaknational-binary-tree-indices-0.0.0-development.tgz into the consumer
plain node import of '.' resolved inside the consumer
packed-consumer smoke: passed
```

Shown to bite, with `dist/index.js` removed before packing:

```text
Error [ERR_MODULE_NOT_FOUND]: Cannot find module '<path> imported from <path>
```

## 4. Only the stated boundary is faked: not applicable

BinaryTreeIndices is pure arithmetic with no boundary; nothing is faked.

## 5. Timings: not failed

Exhaustion of `parent` over every position of the largest tree, as its own
turbo task, which `pnpm check` and CI run, cached on the workspace's inputs
(`turbo run test:exhaustion --filter=@oaknational/binary-tree-indices`,
load average about 5):

```text
 ✓ every position from 1 to 2^32 - 2 has a parent whose child it is 38475ms
      Tests  1 passed (1)
   Duration  38.57s (tests 100%)
real 40.01
```

Earlier runs of the same check took 50.84 s and, on a host loaded by other
lanes, 95.83 s.

The workspace's own tasks, each run alone with `/usr/bin/time -p` (load
average about 4):

```text
pnpm test        real 2.03   (Test Files 2 passed, Tests 2117 passed)
pnpm lint        real 3.75
pnpm type-check  real 0.63
pnpm test:e2e    real 0.27   (the smoke, after a separate build)
```

`pnpm check` wall time and CI times are in the pull request body.
