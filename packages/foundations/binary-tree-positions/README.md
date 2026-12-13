# Binary tree positions

Level 2 of `packages/foundations`: the arithmetic of a binary tree's positions
held in a row, on positions that admission (`@oaknational/foundations-admission`,
level 1) passed. The workspace's level and the kind of its unit are stated in
`package.json`, under `capabilityFoundations`.

## Units

| Unit         | Kind     | What it does                                                                 |
| ------------ | -------- | ---------------------------------------------------------------------------- |
| `arithmetic` | relation | The left child, right child and parent of a position; the root has no parent |

## Who uses it

Code that keeps a binary tree in a row by level order: a binary heap restoring
its order after an append or at a subtree's root, and any walk of such a tree.

## What it promises

Positions are numbered in level order from the root, 0. For an admitted
position `i` within a count `n`:

- `leftChild` gives `2i + 1` and `rightChild` gives `2i + 2`, each within the
  same count, when admission admits it there; otherwise the child is `absent`.
- `parent` gives `⌊(i − 1) / 2⌋` within the same count, and `root` for 0.
- The laws: the parent of either child is the position it came from; following
  parents from any position ends at the root; and descent from the root reaches
  every position of the row exactly once.
- A value that admission did not pass, a number, a lookalike object or a copy
  included, is refused as `position-not-admitted`, at compile time by its type
  and at runtime by admission's recogniser.

Every position of the largest row, 2^32 − 1, is exact: the arithmetic never
narrows to 32 bits.

## What it does not do

- It does not admit positions. It accepts only what admission made, and makes
  its children and parents through admission.
- It holds no items. A row's storage is another unit's.

## Misuse register

| Misuse                                        | What happens                                          |
| --------------------------------------------- | ----------------------------------------------------- |
| A number where a position is asked for        | Does not compile; at runtime, `position-not-admitted` |
| An object shaped like a position, or a copy   | Does not compile; at runtime, `position-not-admitted` |
| Admission installed twice, one copy per level | Every position refused; install one copy              |

## Proof

`src/arithmetic/EVIDENCE.md` records the tests, the mutation run, the seeded
faults, the exhaustive run and the smoke, with their results.

- `pnpm test`: the unit tests and the walk of every row up to 1024 positions.
- `pnpm test:exhaustion`: the parent of every position of the largest row.
  It is run by hand, no gate runs it, and `EVIDENCE.md` records its last run.
- `pnpm test:e2e`: the packed-consumer smoke, with the wrong-kind cases in
  plain JavaScript.
- `pnpm mutate`: the mutation run, with no type checker, so every mutant
  meets the tests at runtime.
