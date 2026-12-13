/**
 * Admission of a position within a count: a whole number below an admitted
 * count, so a place in a row of that many items.
 */
import { isCount, isWholeNumber, type Count } from './count.js';

/** Why a raw value is not a position within the count given. */
export type PositionRefusalReason =
  'count-not-admitted' | 'position-not-whole' | 'position-out-of-range';

/** A raw value that admission refused as a position. */
export interface PositionRefusal {
  readonly kind: 'refused';
  readonly reason: PositionRefusalReason;
}

/** Held by this module alone, so only `admitPosition` can make a position. */
const ADMISSION: unique symbol = Symbol();

/**
 * A position that admission passed, within the count it was admitted under:
 * a frozen object of a class that is not exported, carrying a private mark
 * that `isPosition` tests, and made only by `admitPosition`, as a count is
 * made only by `admitCount`.
 */
class Position {
  readonly kind = 'position';
  /** The whole number admitted: at least 0 and below `count.value`. */
  readonly index: number;
  /** The count the position was admitted within. */
  readonly count: Count;
  readonly #admitted: boolean;

  constructor(index: number, count: Count, key: typeof ADMISSION) {
    this.#admitted = key === ADMISSION;
    this.index = index;
    this.count = count;
    Object.freeze(this);
  }

  /**
   * Whether `candidate` is a position that admission passed. `isPosition` holds this
   * function as it was when the module loaded, so a property set later on
   * the class, which is reachable from any admitted value, changes nothing.
   */
  static recognises(candidate: unknown): candidate is Position {
    return (
      typeof candidate === 'object' &&
      candidate !== null &&
      #admitted in candidate &&
      candidate.#admitted
    );
  }
}

export type { Position };

function refusal(reason: PositionRefusalReason): PositionRefusal {
  return Object.freeze({ kind: 'refused', reason });
}

/**
 * Admit a raw value as a position within an admitted count, or refuse it.
 *
 * The refusals, in the order they are tested: a count that `admitCount` did
 * not pass is `count-not-admitted`; a value that is not a whole number is
 * `position-not-whole`; a whole number below 0, or not below the count, is
 * `position-out-of-range`. A count of 0 holds no position.
 *
 * @param raw - Any value, from any caller; nothing is assumed of its type.
 * @param count - The count the position must lie within, as `admitCount` made it.
 * @returns The admitted position, or the refusal and its reason.
 *
 * @example Right use
 * ```ts
 * import assert from 'node:assert/strict';
 * import { admitCount, admitPosition } from '@oaknational/foundations-admission';
 *
 * const count = admitCount(4);
 * assert.ok(count.kind === 'count');
 * const position = admitPosition(3, count);
 * assert.equal(position.kind === 'position' && position.index, 3);
 * ```
 *
 * @example Misuse: a position not below the count is refused
 * ```ts
 * import assert from 'node:assert/strict';
 * import { admitCount, admitPosition } from '@oaknational/foundations-admission';
 *
 * const count = admitCount(4);
 * assert.ok(count.kind === 'count');
 * assert.deepEqual(admitPosition(4, count), { kind: 'refused', reason: 'position-out-of-range' });
 * ```
 *
 * @example Misuse from JavaScript: a raw number in place of a count is refused
 * ```js
 * import assert from 'node:assert/strict';
 * import { admitPosition } from '@oaknational/foundations-admission';
 *
 * assert.deepEqual(admitPosition(1, 4), { kind: 'refused', reason: 'count-not-admitted' });
 * ```
 */
export function admitPosition(raw: unknown, count: Count): Position | PositionRefusal {
  if (!isCount(count)) {
    return refusal('count-not-admitted');
  }
  if (!isWholeNumber(raw)) {
    return refusal('position-not-whole');
  }
  if (raw < 0 || raw >= count.value) {
    return refusal('position-out-of-range');
  }
  return new Position(raw === 0 ? 0 : raw, count, ADMISSION);
}

/**
 * Whether a value is a position that `admitPosition` passed. A number, a
 * copy, or an object shaped like a position is not.
 *
 * @example
 * ```ts
 * import assert from 'node:assert/strict';
 * import { admitCount, admitPosition, isPosition } from '@oaknational/foundations-admission';
 *
 * const count = admitCount(2);
 * assert.ok(count.kind === 'count');
 * assert.equal(isPosition(admitPosition(1, count)), true);
 * assert.equal(isPosition({ kind: 'position', index: 1 }), false);
 * ```
 */
export const isPosition: (candidate: unknown) => candidate is Position = Position.recognises;
