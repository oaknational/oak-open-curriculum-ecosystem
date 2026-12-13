/**
 * Admission of a count: a whole number from 0 to 2^32 − 1, the length of a
 * row that a binary tree can be held in.
 */

/** The largest count admitted, 2^32 − 1: the most items a row holds. */
export const MAXIMUM_COUNT = 4_294_967_295;

/** Why a raw value is not a count. */
export type CountRefusalReason = 'count-not-whole' | 'count-out-of-range';

/** A raw value that admission refused as a count. */
export interface CountRefusal {
  readonly kind: 'refused';
  readonly reason: CountRefusalReason;
}

/** Held by this module alone, so only `admitCount` can make a count. */
const ADMISSION: unique symbol = Symbol();

/**
 * A count that admission passed: a frozen object of a class that is not
 * exported, carrying a private mark that `isCount` tests. The mark is true
 * only for a count made with admission's key, so the constructor reached
 * through an admitted count makes nothing `isCount` recognises. Its type is
 * nominal, so a number or a lookalike object does not compile where a `Count`
 * is asked for.
 */
class Count {
  readonly kind = 'count';
  /** The whole number admitted, from 0 to 2^32 − 1; negative zero is admitted as 0. */
  readonly value: number;
  readonly #admitted: boolean;

  constructor(value: number, key: typeof ADMISSION) {
    this.#admitted = key === ADMISSION;
    this.value = value;
    Object.freeze(this);
  }

  /**
   * Whether `candidate` is a count that admission passed. `isCount` holds this
   * function as it was when the module loaded, so a property set later on
   * the class, which is reachable from any admitted value, changes nothing.
   */
  static recognises(candidate: unknown): candidate is Count {
    return (
      typeof candidate === 'object' &&
      candidate !== null &&
      #admitted in candidate &&
      candidate.#admitted
    );
  }
}

export type { Count };

/**
 * Whether `raw` is a whole number. `Number.isInteger` is false for anything
 * that is not a number, so this one test also refuses every other kind.
 */
export function isWholeNumber(raw: unknown): raw is number {
  return Number.isInteger(raw);
}

function refusal(reason: CountRefusalReason): CountRefusal {
  return Object.freeze({ kind: 'refused', reason });
}

/**
 * Admit a raw value as a count, or refuse it.
 *
 * The refusals, in the order they are tested: a value that is not a whole
 * number (a string, `NaN`, an infinity, a fraction) is `count-not-whole`; a
 * whole number below 0 or above 2^32 − 1 is `count-out-of-range`.
 *
 * @param raw - Any value, from any caller; nothing is assumed of its type.
 * @returns The admitted count, or the refusal and its reason.
 *
 * @example Right use
 * ```ts
 * import assert from 'node:assert/strict';
 * import { admitCount } from '@oaknational/foundations-admission';
 *
 * const count = admitCount(7);
 * assert.ok(count.kind === 'count');
 * ```
 *
 * @example Misuse: a value that is not a whole number is refused
 * ```ts
 * import assert from 'node:assert/strict';
 * import { admitCount } from '@oaknational/foundations-admission';
 *
 * assert.deepEqual(admitCount('7'), { kind: 'refused', reason: 'count-not-whole' });
 * assert.deepEqual(admitCount(2 ** 32), { kind: 'refused', reason: 'count-out-of-range' });
 * ```
 */
export function admitCount(raw: unknown): Count | CountRefusal {
  if (!isWholeNumber(raw)) {
    return refusal('count-not-whole');
  }
  if (raw < 0 || raw > MAXIMUM_COUNT) {
    return refusal('count-out-of-range');
  }
  return new Count(raw === 0 ? 0 : raw, ADMISSION);
}

/**
 * Whether a value is a count that `admitCount` passed. A number, a copy, or
 * an object shaped like a count is not.
 *
 * @example
 * ```ts
 * import assert from 'node:assert/strict';
 * import { admitCount, isCount } from '@oaknational/foundations-admission';
 *
 * assert.equal(isCount(admitCount(3)), true);
 * assert.equal(isCount({ kind: 'count', value: 3 }), false);
 * ```
 */
export const isCount: (candidate: unknown) => candidate is Count = Count.recognises;
