import { describe, expect, it } from 'vitest';

import { leftChild, parent, rightChild, type Rejected, type RejectionReason } from './index.js';

/**
 * The edges of the domain, written out independently of the unit's own
 * constant. The largest admitted length is 2^32 - 1, so its last index is
 * 2^32 - 2; 2^31 - 1, 2^31 and 2^31 + 1 straddle the signed 32-bit edge.
 */
const LARGEST_LENGTH = 2 ** 32 - 1;
const LAST_INDEX = 2 ** 32 - 2;
const SIGNED_MAX = 2 ** 31 - 1;
const SIGNED_EDGE = 2 ** 31;
const PAST_SIGNED_EDGE = 2 ** 31 + 1;

function rejected(reason: RejectionReason): Rejected {
  return { kind: 'rejected', reason };
}

describe('leftChild', () => {
  it('index 0 in a tree of 2 has left child 1', () => {
    expect(leftChild(0, 2)).toEqual({ kind: 'child', index: 1 });
  });

  it('index 0 in a tree of 1 has no left child: 1 is not below the length', () => {
    expect(leftChild(0, 1)).toEqual({ kind: 'absent' });
  });

  it('index 1 in a tree of 4 has left child 3, the last index', () => {
    expect(leftChild(1, 4)).toEqual({ kind: 'child', index: 3 });
  });

  it('a left child equal to the length is absent', () => {
    expect(leftChild(1, 3)).toEqual({ kind: 'absent' });
  });

  it('index 2^31 - 2 of the largest tree has left child 2^32 - 3, past every 32-bit signed value', () => {
    expect(leftChild(SIGNED_MAX - 1, LARGEST_LENGTH)).toEqual({
      kind: 'child',
      index: 2 ** 32 - 3,
    });
  });

  it('index 2^31 - 1 of the largest tree has no left child: 2^32 - 1 is the length itself', () => {
    expect(leftChild(SIGNED_MAX, LARGEST_LENGTH)).toEqual({ kind: 'absent' });
  });

  it('index 2^31 of the largest tree has no left child: 2^32 + 1 is past the length', () => {
    expect(leftChild(SIGNED_EDGE, LARGEST_LENGTH)).toEqual({ kind: 'absent' });
  });

  it('index 2^31 + 1 of the largest tree has no left child', () => {
    expect(leftChild(PAST_SIGNED_EDGE, LARGEST_LENGTH)).toEqual({ kind: 'absent' });
  });

  it('index 2^32 - 2, the last index of the largest tree, has no left child', () => {
    expect(leftChild(LAST_INDEX, LARGEST_LENGTH)).toEqual({ kind: 'absent' });
  });
});

describe('rightChild', () => {
  it('index 0 in a tree of 3 has right child 2', () => {
    expect(rightChild(0, 3)).toEqual({ kind: 'child', index: 2 });
  });

  it('index 0 in a tree of 2 has no right child: 2 is not below the length', () => {
    expect(rightChild(0, 2)).toEqual({ kind: 'absent' });
  });

  it('index 1 in a tree of 5 has right child 4, the last index', () => {
    expect(rightChild(1, 5)).toEqual({ kind: 'child', index: 4 });
  });

  it('index 2^31 - 2 of the largest tree has right child 2^32 - 2, the last index', () => {
    expect(rightChild(SIGNED_MAX - 1, LARGEST_LENGTH)).toEqual({
      kind: 'child',
      index: LAST_INDEX,
    });
  });

  it('index 2^31 - 1 of the largest tree has no right child: 2^32 is past the length', () => {
    expect(rightChild(SIGNED_MAX, LARGEST_LENGTH)).toEqual({ kind: 'absent' });
  });

  it('index 2^31 of the largest tree has no right child', () => {
    expect(rightChild(SIGNED_EDGE, LARGEST_LENGTH)).toEqual({ kind: 'absent' });
  });

  it('index 2^31 + 1 of the largest tree has no right child', () => {
    expect(rightChild(PAST_SIGNED_EDGE, LARGEST_LENGTH)).toEqual({ kind: 'absent' });
  });

  it('index 2^32 - 2, the last index of the largest tree, has no right child', () => {
    expect(rightChild(LAST_INDEX, LARGEST_LENGTH)).toEqual({ kind: 'absent' });
  });
});

describe('parent', () => {
  it('the root, index 0, has no parent', () => {
    expect(parent(0, 1)).toEqual({ kind: 'root' });
  });

  it('negative zero is the root', () => {
    expect(parent(-0, 1)).toEqual({ kind: 'root' });
  });

  it('index 1, a left child, has parent 0', () => {
    expect(parent(1, 2)).toEqual({ kind: 'parent', index: 0 });
  });

  it('index 2, a right child, has parent 0', () => {
    expect(parent(2, 3)).toEqual({ kind: 'parent', index: 0 });
  });

  it('index 6, a right child, has parent 2', () => {
    expect(parent(6, 7)).toEqual({ kind: 'parent', index: 2 });
  });

  it('index 2^31 - 1 of the largest tree has parent 2^30 - 1', () => {
    expect(parent(SIGNED_MAX, LARGEST_LENGTH)).toEqual({ kind: 'parent', index: 2 ** 30 - 1 });
  });

  it('index 2^31 of the largest tree has parent 2^30 - 1', () => {
    expect(parent(SIGNED_EDGE, LARGEST_LENGTH)).toEqual({ kind: 'parent', index: 2 ** 30 - 1 });
  });

  it('index 2^31 + 1 of the largest tree has parent 2^30', () => {
    expect(parent(PAST_SIGNED_EDGE, LARGEST_LENGTH)).toEqual({ kind: 'parent', index: 2 ** 30 });
  });

  it('index 2^32 - 2, the last index of the largest tree, has parent 2^31 - 2', () => {
    expect(parent(LAST_INDEX, LARGEST_LENGTH)).toEqual({ kind: 'parent', index: 2 ** 31 - 2 });
  });
});

describe('inverse laws', () => {
  // Every index here has both children inside the largest tree; 2^31 - 2 is
  // the last such index, whose right child is the last index, 2^32 - 2.
  it.each([0, 1, 5, 2 ** 30, SIGNED_MAX - 1])(
    'the parent of each child of %i, as the child functions give it, is that index',
    (index) => {
      const parentsOfChildren = [leftChild, rightChild]
        .map((childOf) => childOf(index, LARGEST_LENGTH))
        .map((outcome) =>
          outcome.kind === 'child' ? parent(outcome.index, LARGEST_LENGTH) : outcome,
        );

      expect(parentsOfChildren).toEqual([
        { kind: 'parent', index },
        { kind: 'parent', index },
      ]);
    },
  );
});

describe('length admission', () => {
  it('length 0 is admitted: it holds no index, so every index is out of range', () => {
    expect([leftChild(0, 0), rightChild(0, 0), parent(0, 0)]).toEqual([
      rejected('index-out-of-range'),
      rejected('index-out-of-range'),
      rejected('index-out-of-range'),
    ]);
  });

  it('length 2^32 - 1 is admitted', () => {
    expect(parent(0, LARGEST_LENGTH)).toEqual({ kind: 'root' });
  });

  it.each([
    ['2^32, one past the bound', 2 ** 32],
    ['2^53, far past the bound', 2 ** 53],
    ['-1', -1],
  ])('length %s is out of range', (_name, length) => {
    expect([leftChild(0, length), rightChild(0, length), parent(0, length)]).toEqual([
      rejected('length-out-of-range'),
      rejected('length-out-of-range'),
      rejected('length-out-of-range'),
    ]);
  });

  it.each([
    ['fractional 1.5', 1.5],
    ['NaN', Number.NaN],
    ['Infinity', Number.POSITIVE_INFINITY],
    ['-Infinity', Number.NEGATIVE_INFINITY],
  ])('length %s is not an integer', (_name, length) => {
    expect([leftChild(0, length), rightChild(0, length), parent(0, length)]).toEqual([
      rejected('length-not-integer'),
      rejected('length-not-integer'),
      rejected('length-not-integer'),
    ]);
  });
});

describe('index admission', () => {
  it.each([
    ['-1', -1],
    ['equal to the length', 4],
    ['past the length', 9],
  ])('index %s in a tree of 4 is out of range', (_name, index) => {
    expect([leftChild(index, 4), rightChild(index, 4), parent(index, 4)]).toEqual([
      rejected('index-out-of-range'),
      rejected('index-out-of-range'),
      rejected('index-out-of-range'),
    ]);
  });

  it('index 2^32 - 1 is not below the largest length, so it is out of range', () => {
    expect([
      leftChild(LARGEST_LENGTH, LARGEST_LENGTH),
      rightChild(LARGEST_LENGTH, LARGEST_LENGTH),
      parent(LARGEST_LENGTH, LARGEST_LENGTH),
    ]).toEqual([
      rejected('index-out-of-range'),
      rejected('index-out-of-range'),
      rejected('index-out-of-range'),
    ]);
  });

  it.each([
    ['fractional 0.5', 0.5],
    ['NaN', Number.NaN],
    ['Infinity', Number.POSITIVE_INFINITY],
    ['-Infinity', Number.NEGATIVE_INFINITY],
  ])('index %s is not an integer', (_name, index) => {
    expect([leftChild(index, 4), rightChild(index, 4), parent(index, 4)]).toEqual([
      rejected('index-not-integer'),
      rejected('index-not-integer'),
      rejected('index-not-integer'),
    ]);
  });
});

describe('values that are not numbers, from untyped callers', () => {
  // TypeScript refuses these; the rows prove the runtime refuses them too.
  it.each([
    ['the string "3"', '3'],
    ['null', null],
    ['undefined', undefined],
    ['the bigint 3n', 3n],
    ['a Number object', Object(3)],
  ])('%s as a length is not an integer', (_name, length: unknown) => {
    expect([
      // @ts-expect-error a length must be a number
      leftChild(0, length),
      // @ts-expect-error a length must be a number
      rightChild(0, length),
      // @ts-expect-error a length must be a number
      parent(0, length),
    ]).toEqual([
      rejected('length-not-integer'),
      rejected('length-not-integer'),
      rejected('length-not-integer'),
    ]);
  });

  it.each([
    ['the string "3"', '3'],
    ['null', null],
    ['undefined', undefined],
    ['the bigint 3n', 3n],
    ['a Number object', Object(3)],
  ])('%s as an index is not an integer', (_name, index: unknown) => {
    expect([
      // @ts-expect-error an index must be a number
      leftChild(index, 10),
      // @ts-expect-error an index must be a number
      rightChild(index, 10),
      // @ts-expect-error an index must be a number
      parent(index, 10),
    ]).toEqual([
      rejected('index-not-integer'),
      rejected('index-not-integer'),
      rejected('index-not-integer'),
    ]);
  });
});

describe('admission order', () => {
  it('a length that is not an integer is reported before a bad index', () => {
    expect([leftChild(-1, Number.NaN), rightChild(-1, Number.NaN), parent(-1, Number.NaN)]).toEqual(
      [
        rejected('length-not-integer'),
        rejected('length-not-integer'),
        rejected('length-not-integer'),
      ],
    );
  });

  it('a length out of range is reported before a bad index', () => {
    expect([leftChild(0.5, -1), rightChild(0.5, -1), parent(0.5, -1)]).toEqual([
      rejected('length-out-of-range'),
      rejected('length-out-of-range'),
      rejected('length-out-of-range'),
    ]);
  });

  it('an index that is not an integer is reported before its range is checked', () => {
    const index = Number.POSITIVE_INFINITY;
    expect([leftChild(index, 4), rightChild(index, 4), parent(index, 4)]).toEqual([
      rejected('index-not-integer'),
      rejected('index-not-integer'),
      rejected('index-not-integer'),
    ]);
  });
});
