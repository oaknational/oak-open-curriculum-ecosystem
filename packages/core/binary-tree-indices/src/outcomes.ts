/**
 * The outcome types of BinaryTreeIndices: what `leftChild`, `rightChild`
 * and `parent` return. Every outcome is a plain value with a `kind`; a
 * rejection is one of them, never a throw.
 *
 * @packageDocumentation
 */

/**
 * Why a call's inputs were refused.
 *
 * @remarks
 * - `'length-not-integer'`: the length is not an integer (a fraction,
 *   `NaN`, an infinity, or not a number at all).
 * - `'length-out-of-range'`: the length is an integer below `0` or above
 *   `MAXIMUM_LENGTH`.
 * - `'index-not-integer'`: the position is not an integer.
 * - `'index-out-of-range'`: the position is an integer below `0` or not
 *   below the length.
 *
 * Only the first reason that applies is reported, in the order above.
 *
 * @example
 * Right use: tell a bad length from a bad position.
 * ```ts
 * import assert from 'node:assert/strict';
 * import { leftChild, type RejectionReason } from '@oaknational/binary-tree-indices';
 *
 * const outcome = leftChild(4, 4);
 * const reason: RejectionReason | undefined =
 *   outcome.kind === 'rejected' ? outcome.reason : undefined;
 * assert.equal(reason, 'index-out-of-range');
 * ```
 *
 * @example
 * Misuse: a reason is one of the four names; any other string is a
 * compile error.
 * ```ts
 * import type { RejectionReason } from '@oaknational/binary-tree-indices';
 *
 * // @ts-expect-error 'too-big' is not a rejection reason
 * const reason: RejectionReason = 'too-big';
 * void reason;
 * ```
 */
export type RejectionReason =
  'length-not-integer' | 'length-out-of-range' | 'index-not-integer' | 'index-out-of-range';

/**
 * The outcome of a call whose inputs are outside the domain.
 *
 * @remarks
 * It carries no position. It is a normal return value, never a throw.
 *
 * @example
 * Right use: a negative position is rejected.
 * ```ts
 * import assert from 'node:assert/strict';
 * import { rightChild, type Rejected } from '@oaknational/binary-tree-indices';
 *
 * const expected: Rejected = { kind: 'rejected', reason: 'index-out-of-range' };
 * assert.deepEqual(rightChild(-1, 4), expected);
 * ```
 *
 * @example
 * Misuse: a rejection has no `index` to read.
 * ```ts
 * import type { Rejected } from '@oaknational/binary-tree-indices';
 *
 * const outcome: Rejected = { kind: 'rejected', reason: 'length-not-integer' };
 * // @ts-expect-error a rejection carries no index
 * void outcome.index;
 * ```
 */
export interface Rejected {
  readonly kind: 'rejected';
  readonly reason: RejectionReason;
}

/**
 * The outcome of `leftChild` and `rightChild`.
 *
 * @remarks
 * - `{ kind: 'child', index }`: the child's position, below the length.
 * - `{ kind: 'absent' }`: the position is in the tree but its child would
 *   not be below the length, so the tree has no such child.
 * - {@link Rejected}: the inputs are outside the domain.
 *
 * @example
 * Right use: narrow on `kind` before reading `index`.
 * ```ts
 * import assert from 'node:assert/strict';
 * import { leftChild, type ChildOutcome } from '@oaknational/binary-tree-indices';
 *
 * const outcome: ChildOutcome = leftChild(1, 4);
 * const child = outcome.kind === 'child' ? outcome.index : undefined;
 * assert.equal(child, 3);
 * ```
 *
 * @example
 * Misuse: reading `index` without narrowing is a compile error, because an
 * absent child and a rejection carry none.
 * ```ts
 * import { leftChild } from '@oaknational/binary-tree-indices';
 *
 * const outcome = leftChild(1, 4);
 * // @ts-expect-error index exists only on the 'child' case
 * void outcome.index;
 * ```
 */
export type ChildOutcome =
  { readonly kind: 'child'; readonly index: number } | { readonly kind: 'absent' } | Rejected;

/**
 * The outcome of `parent`.
 *
 * @remarks
 * - `{ kind: 'parent', index }`: the parent's position, below the given one.
 * - `{ kind: 'root' }`: the position is `0`, the root, which has no parent.
 * - {@link Rejected}: the inputs are outside the domain.
 *
 * @example
 * Right use: climb to the root by following parents until `'root'`.
 * ```ts
 * import assert from 'node:assert/strict';
 * import { parent, type ParentOutcome } from '@oaknational/binary-tree-indices';
 *
 * const path: number[] = [];
 * let outcome: ParentOutcome = parent(9, 10);
 * while (outcome.kind === 'parent') {
 *   path.push(outcome.index);
 *   outcome = parent(outcome.index, 10);
 * }
 * assert.deepEqual(path, [4, 1, 0]);
 * assert.equal(outcome.kind, 'root');
 * ```
 *
 * @example
 * Misuse: `'root'` is not a position; it carries no index.
 * ```ts
 * import { parent } from '@oaknational/binary-tree-indices';
 *
 * const outcome = parent(0, 10);
 * // @ts-expect-error index exists only on the 'parent' case
 * void outcome.index;
 * ```
 */
export type ParentOutcome =
  { readonly kind: 'parent'; readonly index: number } | { readonly kind: 'root' } | Rejected;
