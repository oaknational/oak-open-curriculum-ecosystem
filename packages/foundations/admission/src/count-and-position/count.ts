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

/**
 * The base that lets admission mark a plain object as its own: its
 * constructor returns the object it is given, so a subclass's private field
 * is installed on that object. The object keeps `Object.prototype`, so no
 * constructor of admission's is reachable from it.
 */
export class Carrier<Fields extends { readonly kind: string }> {
  /** What the admitted value is. */
  declare readonly kind: Fields['kind'];

  constructor(target: Fields) {
    return target;
  }
}

/**
 * A count that admission passed: a frozen plain object carrying a private
 * mark that only `admitCount` installs. Its type is nominal, so a number or a
 * lookalike object does not compile where a `Count` is asked for, and at
 * runtime `isCount` recognises only what `admitCount` made.
 */
class Count extends Carrier<{ readonly kind: 'count'; readonly value: number }> {
  /** The whole number admitted, from 0 to 2^32 − 1; negative zero is admitted as 0. */
  declare readonly value: number;
  readonly #admitted: undefined;

  /** Whether `candidate` is a count that admission passed. */
  static recognises(candidate: unknown): candidate is Count {
    return typeof candidate === 'object' && candidate !== null && #admitted in candidate;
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
  const count = new Count({ kind: 'count', value: raw === 0 ? 0 : raw });
  Object.freeze(count);
  return count;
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
export function isCount(candidate: unknown): candidate is Count {
  return Count.recognises(candidate);
}
