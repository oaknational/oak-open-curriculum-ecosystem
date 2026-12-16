# `@oaknational/foundations-parts`

The smallest parts of the Capability Foundations: elements that rest on the
language alone. Each is a folder here with one interface, its `index.ts`, and is
imported by its own name. The package is private to this repository.

## `tree-arithmetic`

Where the parent, the children and the first leaf of a binary tree are, when the
tree is kept in a row (an array) a level at a time from the root, left to right.
A heap is the usual example. There is no object for a node and no link to follow.

```ts
import { firstLeafOf, leftChildOf, parentOf } from '@oaknational/foundations-parts/tree-arithmetic';

parentOf(4); // 1
leftChildOf(1); // 3, and the right child is the next place, 4
firstLeafOf(7); // 3: places 0 to 2 have a child, places 3 to 6 have none
```

| Name             | Answers                           | For every whole number                  |
| ---------------- | --------------------------------- | --------------------------------------- |
| `parentOf`       | the place above an index          | from 1 to `MAX_TREE_INDEX`              |
| `leftChildOf`    | the left child of an index        | from 0 to `MAX_TREE_INDEX`              |
| `firstLeafOf`    | the first place that has no child | from 0 to 2^32 - 1, the length of a row |
| `MAX_TREE_INDEX` | the largest index a row can have  |                                         |

**It trusts its caller.** Nothing is checked when it runs: a number outside the
range above gets a wrong answer and no error. `leftChildOf` can answer with a
place past the end of the row, which is how a caller learns that there is no such
child: compare it with the row's length.

### How it is proved

- **Against a second account of the tree.** The tests name each place by the turns
  that lead to it from the root, left or right, and compare the parent and the
  children so named with the arithmetic's. They do it for every place of a small
  tree and for the places around each larger power of two, up to the largest index.
- **The tests are shown to catch the likely mistake.** Three faulty versions, each
  with a shift that fails only on large indices, must be told apart from the real
  one.
- **Every index, on demand.** After a build, from the repository's root:

  ```bash
  pnpm --filter @oaknational/agent-tools foundations-proof whole-domain \
    --element packages/foundations/parts/dist/tree-arithmetic/index.js
  ```

The element claims no qualification for any particular use: these proofs are what
there is to judge it by.

## Changing an element

Two commands hold every element here, in `pnpm check` and in CI:

- `pnpm test` runs the tests and fails if any statement, branch, function or line
  of an element is not covered.
- `pnpm mutate` changes the code in small ways, sets aside each change the compiler
  refuses, and fails if the tests miss one of the rest. It does not change a shift
  or a number, so an element whose answer rests on one needs a test that shows the
  wrong shift or number caught, as `tree-arithmetic` has.
