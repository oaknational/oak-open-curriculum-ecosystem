import assert from 'node:assert/strict';

import { admitCount, admitPosition, type Position } from '@oaknational/foundations-admission';
import { describe, expect, it } from 'vitest';

import { leftChild, parent, rightChild } from './arithmetic.js';

/**
 * The edges of the domain, written out independently of admission's own
 * constant: the largest count is 2^32 - 1, so its last position is 2^32 - 2;
 * 2^31 - 1, 2^31 and 2^31 + 1 straddle the signed 32-bit edge.
 */
const LARGEST = 2 ** 32 - 1;
const LAST = 2 ** 32 - 2;
const SIGNED_MAX = 2 ** 31 - 1;

/** A position admission passed; a refusal here is a broken fixture, and the assertion fails the test. */
function at(index: number, count = LARGEST): Position {
  const admittedCount = admitCount(count);
  assert.ok(admittedCount.kind === 'count', `fixture count ${String(count)} was refused`);
  const position = admitPosition(index, admittedCount);
  assert.ok(position.kind === 'position', `fixture position ${String(index)} was refused`);
  return position;
}

const NOT_ADMITTED = { kind: 'refused', reason: 'position-not-admitted' };

describe('leftChild', () => {
  it.each([
    ['0 in a row of 2 is 1', 0, 2, 1],
    ['1 in a row of 4 is 3, the last position', 1, 4, 3],
    [
      '2^31 - 2 of the largest row is 2^32 - 3, past every signed 32-bit value',
      SIGNED_MAX - 1,
      LARGEST,
      2 ** 32 - 3,
    ],
  ])('the left child of %s', (_name, index, count, child) => {
    expect(leftChild(at(index, count))).toMatchObject({
      kind: 'child',
      position: { index: child },
    });
  });

  it.each([
    ['0 in a row of 1: 1 is not below the count', 0, 1],
    ['1 in a row of 3: 3 equals the count', 1, 3],
    ['2^31 - 1 of the largest row: 2^32 - 1 equals the count', SIGNED_MAX, LARGEST],
    ['2^31 of the largest row', 2 ** 31, LARGEST],
    ['2^32 - 2, the last position of the largest row', LAST, LARGEST],
  ])('%s has no left child', (_name, index, count) => {
    expect(leftChild(at(index, count))).toEqual({ kind: 'absent' });
  });

  it('keeps the count the position was admitted within', () => {
    const position = at(0, 2);
    expect(leftChild(position)).toMatchObject({ position: { count: position.count } });
  });
});

describe('rightChild', () => {
  it.each([
    ['0 in a row of 3 is 2', 0, 3, 2],
    ['1 in a row of 5 is 4, the last position', 1, 5, 4],
    ['2^31 - 2 of the largest row is 2^32 - 2, the last position', SIGNED_MAX - 1, LARGEST, LAST],
  ])('the right child of %s', (_name, index, count, child) => {
    expect(rightChild(at(index, count))).toMatchObject({
      kind: 'child',
      position: { index: child },
    });
  });

  it.each([
    ['0 in a row of 2: 2 equals the count', 0, 2],
    ['2^31 - 1 of the largest row: 2^32 is past the count', SIGNED_MAX, LARGEST],
    ['2^32 - 2, the last position of the largest row', LAST, LARGEST],
  ])('%s has no right child', (_name, index, count) => {
    expect(rightChild(at(index, count))).toEqual({ kind: 'absent' });
  });
});

describe('parent', () => {
  it('the root, position 0, has no parent', () => {
    expect(parent(at(0, 1))).toEqual({ kind: 'root' });
  });

  it.each([
    ['1, a left child, is 0', 1, 0],
    ['2, a right child, is 0', 2, 0],
    ['5, a left child, is 2', 5, 2],
    ['6, a right child, is 2', 6, 2],
    ['2^31 - 1 is 2^30 - 1', SIGNED_MAX, 2 ** 30 - 1],
    ['2^31 is 2^30 - 1', 2 ** 31, 2 ** 30 - 1],
    ['2^31 + 1 is 2^30', 2 ** 31 + 1, 2 ** 30],
    ['2^32 - 2, the last position of the largest row, is 2^31 - 2', LAST, SIGNED_MAX - 1],
  ])('the parent of %s', (_name, index, above) => {
    expect(parent(at(index))).toMatchObject({ kind: 'parent', position: { index: above } });
  });
});

describe('the laws', () => {
  it.each([0, 1, 5, 2 ** 30, SIGNED_MAX - 1])(
    'the parent of each child of %i is that position, within the same count',
    (index) => {
      const origin = at(index);
      const parents = [leftChild(origin), rightChild(origin)].map((outcome) =>
        outcome.kind === 'child' ? parent(outcome.position) : outcome,
      );
      expect(parents).toMatchObject([
        { kind: 'parent', position: { index, count: origin.count } },
        { kind: 'parent', position: { index, count: origin.count } },
      ]);
    },
  );
});

describe('a value admission did not pass is refused', () => {
  it('refuses a structured copy of a position', () => {
    const forged = structuredClone(at(1, 4));
    expect([leftChild(forged), rightChild(forged), parent(forged)]).toEqual([
      NOT_ADMITTED,
      NOT_ADMITTED,
      NOT_ADMITTED,
    ]);
  });

  it('refuses a copy of the root, before it is taken for the root', () => {
    expect(parent(structuredClone(at(0, 1)))).toEqual(NOT_ADMITTED);
  });
});
