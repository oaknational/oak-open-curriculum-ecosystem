/**
 * Exhaustion check for `parent` over the whole domain of the largest tree.
 *
 * For every position `i` from 1 to 2^32 - 2 (the last position of a tree of
 * 2^32 - 1 nodes), `parent(i, 2^32 - 1)` must name an integer `p` with
 * `0 <= p < i` whose children include `i`: `i - 2p` is 1 or 2. That is the
 * inverse law, not the formula, so the check does not repeat the code it
 * judges. It catches faults that only appear at some positions, such as a
 * signed shift `(i - 1) >> 1`, which first goes wrong at 2^31 + 1.
 */
import { describe, expect, it } from 'vitest';

import { parent } from '../src/index.js';

/** The largest length, written out independently of the unit's own constant. */
const LARGEST_LENGTH = 2 ** 32 - 1;

/** Whether `parent(index)` in the largest tree names an integer `p` below it with `index - 2p` 1 or 2. */
function hasLawfulParent(index: number): boolean {
  const outcome = parent(index, LARGEST_LENGTH);
  const found = outcome.kind === 'parent' ? outcome.index : Number.NaN;
  const offset = index - 2 * found;
  return Number.isInteger(found) && found >= 0 && found < index && (offset === 1 || offset === 2);
}

describe('parent, over every position of the largest tree', () => {
  it('every position from 1 to 2^32 - 2 has a parent whose child it is', () => {
    let index = 1;
    while (index < LARGEST_LENGTH && hasLawfulParent(index)) {
      index += 1;
    }

    // On success the loop ends one past the last position, 2^32 - 1; on
    // failure it stops at the first position that breaks the law, which the
    // failure message then names.
    expect(index).toBe(LARGEST_LENGTH);
  });
});
