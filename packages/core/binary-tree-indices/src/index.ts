/**
 * BinaryTreeIndices: the exact parent and child relations of a binary tree
 * held in an array, the first step towards a binary heap.
 *
 * @remarks
 * A tree of `length` nodes occupies the array positions `0` to
 * `length - 1`; position `0` is the root. The length is an integer from `0`
 * to {@link MAXIMUM_LENGTH} (`2^32 - 1`, the largest JavaScript array
 * length), so a position is an integer from `0` to `2^32 - 2` and below the
 * length. For a position `i`, the left child is `2i + 1`, the right child is
 * `2i + 2`, and the parent of every position but the root is
 * `floor((i - 1) / 2)`. The arithmetic is exact over the whole domain: no
 * result passes through a 32-bit integer, and nothing is allocated in
 * proportion to the length.
 *
 * Every function checks its inputs and returns a declared outcome; none
 * throws. The length is checked before the position: a length that is not
 * an integer is reported first, then a length out of range, then a position
 * that is not an integer, then a position out of range.
 *
 * @packageDocumentation
 */

import type { ChildOutcome, ParentOutcome, Rejected, RejectionReason } from './outcomes.js';

export type { ChildOutcome, ParentOutcome, Rejected, RejectionReason } from './outcomes.js';

/**
 * The largest length a tree may have: `2^32 - 1`, which is `4294967295`.
 *
 * @remarks
 * It is the largest length of a JavaScript array. Its last position is
 * `2^32 - 2`. A length past it is rejected with `'length-out-of-range'`;
 * it is never narrowed or wrapped.
 *
 * @example
 * Right use: the last position of the largest tree has a parent.
 * ```ts
 * import assert from 'node:assert/strict';
 * import { MAXIMUM_LENGTH, parent } from '@oaknational/binary-tree-indices';
 *
 * assert.deepEqual(parent(MAXIMUM_LENGTH - 1, MAXIMUM_LENGTH), {
 *   kind: 'parent',
 *   index: 2147483646,
 * });
 * ```
 *
 * @example
 * Misuse: a length one past the bound is rejected, not wrapped to zero.
 * ```ts
 * import assert from 'node:assert/strict';
 * import { MAXIMUM_LENGTH, parent } from '@oaknational/binary-tree-indices';
 *
 * assert.deepEqual(parent(0, MAXIMUM_LENGTH + 1), {
 *   kind: 'rejected',
 *   reason: 'length-out-of-range',
 * });
 * ```
 */
export const MAXIMUM_LENGTH = 4_294_967_295;

function rejected(reason: RejectionReason): Rejected {
  return { kind: 'rejected', reason };
}

function admit(index: number, length: number): Rejected | undefined {
  if (!Number.isInteger(length)) {
    return rejected('length-not-integer');
  }
  if (length < 0 || length > MAXIMUM_LENGTH) {
    return rejected('length-out-of-range');
  }
  if (!Number.isInteger(index)) {
    return rejected('index-not-integer');
  }
  if (index < 0 || index >= length) {
    return rejected('index-out-of-range');
  }
  return undefined;
}

function child(candidate: number, length: number): ChildOutcome {
  return candidate < length ? { kind: 'child', index: candidate } : { kind: 'absent' };
}

/**
 * The position of the left child of `index` in a tree of `length` nodes.
 *
 * @remarks
 * Domain: `length` an integer from `0` to {@link MAXIMUM_LENGTH}; `index` an
 * integer from `0` to `length - 1`. The left child is `2 * index + 1`,
 * computed exactly. Outcomes: `'child'` when it is below `length`,
 * `'absent'` when it is not, and `'rejected'` for inputs outside the
 * domain (see {@link RejectionReason}).
 *
 * @param index - the position whose left child is wanted
 * @param length - the number of nodes in the tree
 * @returns the left child's position, its absence, or the rejection
 *
 * @example
 * Right use: the root of a tree of 2 has left child 1; of a tree of 1, none.
 * ```ts
 * import assert from 'node:assert/strict';
 * import { leftChild } from '@oaknational/binary-tree-indices';
 *
 * assert.deepEqual(leftChild(0, 2), { kind: 'child', index: 1 });
 * assert.deepEqual(leftChild(0, 1), { kind: 'absent' });
 * ```
 *
 * @example
 * Misuse: a position given as a string is rejected at runtime, and the
 * types refuse it at compile time.
 * ```ts
 * import assert from 'node:assert/strict';
 * import { leftChild } from '@oaknational/binary-tree-indices';
 *
 * // @ts-expect-error a position is a number
 * const outcome = leftChild('3', 10);
 * assert.deepEqual(outcome, { kind: 'rejected', reason: 'index-not-integer' });
 * ```
 */
export function leftChild(index: number, length: number): ChildOutcome {
  return admit(index, length) ?? child(2 * index + 1, length);
}

/**
 * The position of the right child of `index` in a tree of `length` nodes.
 *
 * @remarks
 * Domain as for {@link leftChild}. The right child is `2 * index + 2`,
 * computed exactly. Outcomes: `'child'` when it is below `length`,
 * `'absent'` when it is not, and `'rejected'` for inputs outside the
 * domain.
 *
 * @param index - the position whose right child is wanted
 * @param length - the number of nodes in the tree
 * @returns the right child's position, its absence, or the rejection
 *
 * @example
 * Right use: past the signed 32-bit edge, the result is still exact.
 * ```ts
 * import assert from 'node:assert/strict';
 * import { MAXIMUM_LENGTH, rightChild } from '@oaknational/binary-tree-indices';
 *
 * assert.deepEqual(rightChild(2147483646, MAXIMUM_LENGTH), {
 *   kind: 'child',
 *   index: 4294967294,
 * });
 * assert.deepEqual(rightChild(2147483647, MAXIMUM_LENGTH), { kind: 'absent' });
 * ```
 *
 * @example
 * Misuse: a fractional position is rejected, not rounded.
 * ```ts
 * import assert from 'node:assert/strict';
 * import { rightChild } from '@oaknational/binary-tree-indices';
 *
 * assert.deepEqual(rightChild(0.5, 4), { kind: 'rejected', reason: 'index-not-integer' });
 * ```
 */
export function rightChild(index: number, length: number): ChildOutcome {
  return admit(index, length) ?? child(2 * index + 2, length);
}

/**
 * The position of the parent of `index` in a tree of `length` nodes.
 *
 * @remarks
 * Domain as for {@link leftChild}. The parent of every position but the
 * root is `floor((index - 1) / 2)`, computed exactly. Outcomes: `'parent'`
 * for a position above `0`, `'root'` for position `0`, and `'rejected'`
 * for inputs outside the domain. Following parents from any position
 * reaches the root in at most 31 steps.
 *
 * @param index - the position whose parent is wanted
 * @param length - the number of nodes in the tree
 * @returns the parent's position, the root marker, or the rejection
 *
 * @example
 * Right use: both children of 2^30 have it as their parent.
 * ```ts
 * import assert from 'node:assert/strict';
 * import { MAXIMUM_LENGTH, parent } from '@oaknational/binary-tree-indices';
 *
 * assert.deepEqual(parent(2147483649, MAXIMUM_LENGTH), { kind: 'parent', index: 1073741824 });
 * assert.deepEqual(parent(2147483650, MAXIMUM_LENGTH), { kind: 'parent', index: 1073741824 });
 * ```
 *
 * @example
 * Misuse: a position equal to the length is outside the tree.
 * ```ts
 * import assert from 'node:assert/strict';
 * import { parent } from '@oaknational/binary-tree-indices';
 *
 * assert.deepEqual(parent(4, 4), { kind: 'rejected', reason: 'index-out-of-range' });
 * ```
 */
export function parent(index: number, length: number): ParentOutcome {
  return (
    admit(index, length) ??
    (index === 0 ? { kind: 'root' } : { kind: 'parent', index: Math.floor((index - 1) / 2) })
  );
}
