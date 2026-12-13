import assert from 'node:assert/strict';

import { describe, expect, it } from 'vitest';

import { admitCount } from './count.js';
import { admitPosition } from './position.js';

/** The largest count, written out independently of the unit's own constant. */
const LARGEST = 2 ** 32 - 1;

describe('admission over every whole number of its range', () => {
  it('admits every count from 0 to 2^32 - 1, and every position of the largest count, as itself', () => {
    const largest = admitCount(LARGEST);
    assert.ok(largest.kind === 'count');
    let unequal = 0;
    for (let raw = 0; raw < LARGEST; raw += 1) {
      const counted = admitCount(raw);
      const placed = admitPosition(raw, largest);
      unequal += Number(counted.kind !== 'count' || counted.value !== raw);
      unequal += Number(placed.kind !== 'position' || placed.index !== raw);
    }
    expect([unequal, largest.value]).toEqual([0, LARGEST]);
  });
});
