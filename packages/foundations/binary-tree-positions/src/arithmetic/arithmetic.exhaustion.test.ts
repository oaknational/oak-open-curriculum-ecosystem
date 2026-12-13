import assert from 'node:assert/strict';

import { admitCount, admitPosition } from '@oaknational/foundations-admission';
import { describe, expect, it } from 'vitest';

import { parent } from './arithmetic.js';

/** The largest count, written out independently of admission's own constant. */
const LARGEST = 2 ** 32 - 1;

describe('parent over every position of the largest row', () => {
  it('every position from 1 to 2^32 - 2 is one or two past twice its parent', () => {
    const count = admitCount(LARGEST);
    assert.ok(count.kind === 'count');
    let lawless = 0;
    for (let index = 1; index < LARGEST; index += 1) {
      const position = admitPosition(index, count);
      const above = position.kind === 'position' ? parent(position) : position;
      const step = above.kind === 'parent' ? index - 2 * above.position.index : 0;
      lawless += Number(step !== 1 && step !== 2);
    }
    expect(lawless).toBe(0);
  });
});
