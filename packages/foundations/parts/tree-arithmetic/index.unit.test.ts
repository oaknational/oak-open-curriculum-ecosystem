import { expect, it } from 'vitest';

import { firstLeafOf, leftChildOf, MAX_TREE_INDEX, parentOf } from './index.js';

it('the largest index is one below the largest length an array can have', () => {
  const longestRow: number[] = [];
  longestRow.length = MAX_TREE_INDEX + 1;

  expect(longestRow).toHaveLength(2 ** 32 - 1);
  expect(() => {
    longestRow.length = MAX_TREE_INDEX + 2;
  }).toThrow(RangeError);
});

it('the root has places 1 and 2 as its children, and is the parent of both', () => {
  expect(leftChildOf(0)).toBe(1);
  expect([parentOf(1), parentOf(2)]).toEqual([0, 0]);
});

it.each([
  { index: 2 ** 31 - 1, parent: 1_073_741_823 },
  { index: 2 ** 31, parent: 1_073_741_823 },
  { index: 2 ** 31 + 1, parent: 1_073_741_824 },
  { index: MAX_TREE_INDEX, parent: 2_147_483_646 },
])('the parent of $index is $parent', ({ index, parent }) => {
  expect(parentOf(index)).toBe(parent);
});

it.each([
  { index: 2 ** 31 - 1, leftChild: 4_294_967_295 },
  { index: 2 ** 31, leftChild: 4_294_967_297 },
  { index: MAX_TREE_INDEX, leftChild: 8_589_934_589 },
])('the left child of $index is $leftChild, past the end of any row', ({ index, leftChild }) => {
  expect(leftChildOf(index)).toBe(leftChild);
});

it.each([
  { length: 0, firstLeaf: 0 },
  { length: 1, firstLeaf: 0 },
  { length: 2, firstLeaf: 1 },
  { length: 3, firstLeaf: 1 },
  { length: 2 ** 32 - 1, firstLeaf: 2_147_483_647 },
])('the first leaf of a row of $length is $firstLeaf', ({ length, firstLeaf }) => {
  expect(firstLeafOf(length)).toBe(firstLeaf);
});
