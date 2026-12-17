/**
 * The arithmetic of a binary tree kept in a row, with no object for a node and
 * no link between nodes.
 *
 * The places of the row are the places of the tree, read a level at a time from
 * the root, left to right:
 *
 * ```text
 *          0
 *      1       2
 *    3   4   5   6
 * ```
 *
 * Each function trusts the domain it states and checks nothing: the caller
 * already knows its index is in range, and a check here would be paid for at
 * every step of every walk.
 *
 * @packageDocumentation
 */

/** The largest index a row can have: one below the largest length of an array, 2^32 - 1. */
export const MAX_TREE_INDEX = 4_294_967_294;

/**
 * The place above a place.
 *
 * The shift halves and rounds down. It is the unsigned one, so it is exact for
 * every index of a row; a signed shift turns negative above 2^31.
 *
 * @param index - A whole number from 1 to {@link MAX_TREE_INDEX}. The root, 0, has no parent.
 * @returns The parent's index.
 */
export function parentOf(index: number): number {
  return (index - 1) >>> 1;
}

/**
 * The left child of a place. The right child is the next place, one more.
 *
 * The answer can be past the end of the row, which is how a caller learns that
 * there is no such child: compare it with the row's length. It is exact however
 * far past it is, because nothing here narrows it to 32 bits.
 *
 * The index is added to itself, and reads nothing beside it. A two held in a
 * module constant is bundled as a module variable, which V8 cannot fold, so
 * every call would multiply by an unknown number and check it for overflow.
 *
 * @param index - A whole number from 0 to {@link MAX_TREE_INDEX}.
 * @returns The left child's index, whether or not the row reaches it.
 */
export function leftChildOf(index: number): number {
  return index + index + 1;
}

/**
 * The first place that has no child. Every place before it has at least one,
 * and no place from it on has any.
 *
 * @param length - How many places the row has: a whole number from 0 to 2^32 - 1.
 * @returns The first leaf's index; 0 for a row of no places, and for a row of one.
 */
export function firstLeafOf(length: number): number {
  return length >>> 1;
}
