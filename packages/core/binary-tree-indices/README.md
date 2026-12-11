# @oaknational/binary-tree-indices

The exact parent and child relations of a binary tree held in an array: the
first step towards a binary heap.

## What it is for

A binary heap, and any other complete binary tree, can be stored in a plain
array with no pointers. Position `0` is the root; the left child of position
`i` is `2i + 1`, its right child is `2i + 2`, and its parent is
`floor((i - 1) / 2)`. The arithmetic is short and easy to get wrong in ways
that pass small tests: a bitwise shift or `| 0` narrows it to 32 bits, and
the tree breaks only past position `2^31`. This package does that arithmetic
once, exactly, over every array length JavaScript allows, and says what
happens at every edge.

## Who uses it

Authors of array-backed tree structures. Its first consumer is the binary
heap of the Capability Foundations first delivery
(`.agent/plans/delivery/graph-and-queue-foundations-delivery.plan.md`), whose
repair steps move between positions by these relations.

## The contract

```ts
import { leftChild, parent, rightChild } from '@oaknational/binary-tree-indices';

leftChild(1, 4); // { kind: 'child', index: 3 }
rightChild(1, 4); // { kind: 'absent' }: position 4 is not below the length
parent(3, 4); // { kind: 'parent', index: 1 }
parent(0, 4); // { kind: 'root' }
parent(4, 4); // { kind: 'rejected', reason: 'index-out-of-range' }
```

| Export                                                         | What it is                                                                    |
| -------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `leftChild(index, length)`                                     | `2 * index + 1` if it is below `length`, else absent                          |
| `rightChild(index, length)`                                    | `2 * index + 2` if it is below `length`, else absent                          |
| `parent(index, length)`                                        | `floor((index - 1) / 2)` for a position above 0; `'root'` for 0               |
| `MAXIMUM_LENGTH`                                               | `2^32 - 1`, the largest length admitted (the largest JavaScript array length) |
| `ChildOutcome`, `ParentOutcome`, `Rejected`, `RejectionReason` | the outcome types                                                             |

- **Domain.** `length` is an integer from `0` to `2^32 - 1`. `index` is an
  integer from `0` to `length - 1`; the last position of the largest tree is
  `2^32 - 2`.
- **Outcomes.** Every function returns a plain value with a `kind`, and none
  throws. An absent child (`'absent'`) and the root's missing parent
  (`'root'`) are normal answers about a valid position. Inputs outside the
  domain return `{ kind: 'rejected', reason }`, with one of four reasons:
  `'length-not-integer'`, `'length-out-of-range'`, `'index-not-integer'`,
  `'index-out-of-range'`. A fraction, `NaN` and an infinity are "not
  integer"; `-0` is the integer `0`. The contract is for numbers only.
- **Order.** The length is checked before the position, so an input bad in
  both ways reports the length.
- **Exactness.** No result passes through a 32-bit integer, and nothing is
  allocated in proportion to the length, so the whole domain is checked
  without building a large array.
- **Laws.** Each child's parent is the position it came from; every parent
  is below its child; following parents from any position reaches the root
  in at most 31 steps.

Each export's TSDoc states its contract with an example of right use and of
misuse. The behaviour each example shows has a named unit test, and the packed-consumer
smoke runs each example's call against the installed package. The
examples are documentation and are not compiled: a misuse the types refuse
is shown with `@ts-expect-error`, and the types themselves are held by the
source under the workspace's `type-check`.

## What it does not do

- It holds no tree and stores no values: it is arithmetic on positions.
  Storage, ordering and the heap itself are separate units.
- It does not clamp, round or wrap. A position past the end is rejected, not
  moved inside the tree.
- It does not support lengths past `2^32 - 1`. A larger "array" is not a
  JavaScript array, and its positions are rejected rather than computed with
  less precision.
- It offers no other tree shapes (d-ary, left-leaning, one-based).

## Why its outcome type is its own

The package has no runtime dependencies, not even the repository's
`@oaknational/result`. It is a Primitive in the Capability Foundations sense
(`docs/architecture/foundations/oce-cf-reconstruction.md` §1): a minimal local
outcome that belongs only to this contract keeps it independent, and its
packed form installs and runs with nothing else. The import boundary holds
that line: [`eslint.config.ts`](eslint.config.ts) applies the ESLint plugin's
`selfContainedPrimitiveImportRules` to `src/`, so the source may import only
from its own directory, and the plugin's own tests prove the rule refuses
every other import.

## Misuse register

| Misuse                                                    | What happens                                                                              |
| --------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Reading `index` without checking `kind`                   | Compile error: only the `'child'` and `'parent'` cases carry one.                         |
| Treating `'absent'` as an error                           | It is not one: it says the tree has no such child. Only `'rejected'` reports bad input.   |
| Treating `'root'` as position 0's parent                  | The root has no parent; `'root'` carries no index.                                        |
| Passing a length larger than the tree                     | The answer is about that larger tree: a child below the given length is reported present. |
| A fractional, `NaN` or infinite position or length        | Rejected with the matching `-not-integer` reason; never rounded.                          |
| A length past `2^32 - 1`                                  | Rejected with `'length-out-of-range'`; never wrapped.                                     |
| A string or other non-number                              | Refused at compile time in TypeScript; the contract is for numbers only.                  |
| Re-implementing the arithmetic with `>>`, `>>>` or `\| 0` | Narrows to 32 bits and breaks past `2^31`; use these functions instead.                   |

## Assurance

The unit is built under the Capability Foundations stage 0 regime: small
enough that every path is named in a test, every mutant killed or given a
written disposition, documented where a user reads it, and shown from
outside. [`EVIDENCE.md`](EVIDENCE.md) quotes the runs.

| Check                                                                                                                                             | Command                | Where it runs                                 |
| ------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- | --------------------------------------------- |
| Unit tests (`src/`) and the tree walk (`tests/`)                                                                                                  | `pnpm test`            | `pnpm check`, CI                              |
| Packed package: a smoke importing every exports key and running the user-level behaviour under plain `node`                                       | `pnpm test:e2e`        | `pnpm check`, CI                              |
| Lint, then `scripts/check-import-boundary.ts`: this workspace's config applies a boundary that refuses forbidden imports to every production file | `pnpm lint`            | `pnpm check`, CI                              |
| Exhaustion of `parent` over every position (`exhaustion/`)                                                                                        | `pnpm test:exhaustion` | `pnpm check`, CI (its own turbo task, cached) |
| Mutation testing                                                                                                                                  | `pnpm mutate`          | by hand; log in `mutation-evidence/`          |

Seeded faults were applied once by a throwaway driver and are not a
standing check; the log of the faults seeded in the source is in
`mutation-evidence/`, and the faults seeded in the built file and the
boundary rule's mutants are quoted in `EVIDENCE.md`. The type contract
(which cases carry an `index`, and that a misused type fails to compile) is
the compiler's to prove: the workspace's `type-check` covers the source,
and nothing tests types.

The workspace declares `"workspaceClass": "capability-foundations"` (ADR-230).
The class's validator and stricter lint tier have not landed yet, so the
declaration is not yet checked by a gate.
