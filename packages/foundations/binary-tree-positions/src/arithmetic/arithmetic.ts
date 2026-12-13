/**
 * The arithmetic of a binary tree's positions, on positions that admission
 * passed: a position's left child, right child and parent, and the root,
 * which has no parent. Positions are numbered in level order from the root,
 * 0, so the children of `i` are `2i + 1` and `2i + 2` and its parent is
 * `⌊(i − 1) / 2⌋`. A child exists only where admission admits it within the
 * same count, so a child past the end of the row is absent.
 */
import { admitPosition, isPosition, type Position } from '@oaknational/foundations-admission';

/** The face of this unit carries the admitted types it speaks of. */
export type { Count, Position } from '@oaknational/foundations-admission';

/** A value that admission did not pass, given where a position was asked for. */
export interface PositionNotAdmitted {
  readonly kind: 'refused';
  readonly reason: 'position-not-admitted';
}

/** A child of a position: present within the same count, or absent. */
export type ChildOutcome =
  | { readonly kind: 'child'; readonly position: Position }
  | { readonly kind: 'absent' }
  | PositionNotAdmitted;

/** The parent of a position, or the root's own answer that it has none. */
export type ParentOutcome =
  | { readonly kind: 'parent'; readonly position: Position }
  | { readonly kind: 'root' }
  | PositionNotAdmitted;

function notAdmitted(): PositionNotAdmitted {
  return Object.freeze({ kind: 'refused', reason: 'position-not-admitted' });
}

function absent(): { readonly kind: 'absent' } {
  return Object.freeze({ kind: 'absent' });
}

function root(): { readonly kind: 'root' } {
  return Object.freeze({ kind: 'root' });
}

/**
 * One move in the tree: admission is asked for the position at `index` in the
 * same count, and its answer is named `reached`, or `missing` makes the
 * outcome when admission refuses. Every move goes through here, so one test
 * of admission's answer serves all three.
 */
function move<Reached extends 'child' | 'parent', Missing>(
  from: Position,
  index: number,
  reached: Reached,
  missing: () => Missing,
): { readonly kind: Reached; readonly position: Position } | Missing {
  const next = admitPosition(index, from.count);
  return next.kind === 'position' ? Object.freeze({ kind: reached, position: next }) : missing();
}

function childAt(position: Position, offset: 1 | 2): ChildOutcome {
  if (!isPosition(position)) {
    return notAdmitted();
  }
  return move(position, 2 * position.index + offset, 'child', absent);
}

/**
 * The left child of a position, `2i + 1`, if the count holds it.
 *
 * @param position - A position that admission passed.
 * @returns The child, `absent` past the end of the row, or a refusal of a
 *   value admission did not pass.
 *
 * @example Right use
 * ```ts
 * import assert from 'node:assert/strict';
 * import { admitCount, admitPosition } from '@oaknational/foundations-admission';
 * import { leftChild } from '@oaknational/foundations-binary-tree-positions';
 *
 * const count = admitCount(4);
 * assert.ok(count.kind === 'count');
 * const position = admitPosition(1, count);
 * assert.ok(position.kind === 'position');
 * const child = leftChild(position);
 * assert.equal(child.kind === 'child' && child.position.index, 3);
 * ```
 *
 * @example Misuse from JavaScript: a number in place of a position is refused
 * ```js
 * import assert from 'node:assert/strict';
 * import { leftChild } from '@oaknational/foundations-binary-tree-positions';
 *
 * assert.deepEqual(leftChild(1), { kind: 'refused', reason: 'position-not-admitted' });
 * ```
 */
export function leftChild(position: Position): ChildOutcome {
  return childAt(position, 1);
}

/**
 * The right child of a position, `2i + 2`, if the count holds it.
 *
 * @param position - A position that admission passed.
 * @returns The child, `absent` past the end of the row, or a refusal of a
 *   value admission did not pass.
 *
 * @example Right use: the last position of a row has no right child
 * ```ts
 * import assert from 'node:assert/strict';
 * import { admitCount, admitPosition } from '@oaknational/foundations-admission';
 * import { rightChild } from '@oaknational/foundations-binary-tree-positions';
 *
 * const count = admitCount(4);
 * assert.ok(count.kind === 'count');
 * const position = admitPosition(3, count);
 * assert.ok(position.kind === 'position');
 * assert.deepEqual(rightChild(position), { kind: 'absent' });
 * ```
 */
export function rightChild(position: Position): ChildOutcome {
  return childAt(position, 2);
}

/**
 * The parent of a position, `⌊(i − 1) / 2⌋`, or `root` for position 0.
 *
 * @param position - A position that admission passed.
 * @returns The parent, `root`, or a refusal of a value admission did not pass.
 *
 * @example Right use
 * ```ts
 * import assert from 'node:assert/strict';
 * import { admitCount, admitPosition } from '@oaknational/foundations-admission';
 * import { parent } from '@oaknational/foundations-binary-tree-positions';
 *
 * const count = admitCount(7);
 * assert.ok(count.kind === 'count');
 * const position = admitPosition(6, count);
 * assert.ok(position.kind === 'position');
 * const above = parent(position);
 * assert.equal(above.kind === 'parent' && above.position.index, 2);
 * ```
 *
 * @example Misuse from JavaScript: an object shaped like a position is refused
 * ```js
 * import assert from 'node:assert/strict';
 * import { parent } from '@oaknational/foundations-binary-tree-positions';
 *
 * assert.deepEqual(parent({ kind: 'position', index: 6 }), {
 *   kind: 'refused',
 *   reason: 'position-not-admitted',
 * });
 * ```
 */
export function parent(position: Position): ParentOutcome {
  if (!isPosition(position)) {
    return notAdmitted();
  }
  if (position.index === 0) {
    return root();
  }
  // A parent is below its child, so admission always passes it. Only
  // admission makes a position, so the move still asks, and would fail closed.
  return move(position, Math.floor((position.index - 1) / 2), 'parent', notAdmitted);
}
