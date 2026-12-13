/**
 * What a user does with the arithmetic, run under plain `node` in the packed
 * consumer: each documented example's call with its stated result, the
 * promise that the largest row never narrows to 32 bits, then every row of up
 * to 64 positions walked down from the root and climbed back.
 */
import assert from 'node:assert/strict';

import { admitCount, admitPosition, type Position } from '@oaknational/foundations-admission';

import { leftChild, parent, rightChild } from './unit.js';

function at(index: number, length: number): Position {
  const count = admitCount(length);
  assert.ok(count.kind === 'count');
  const position = admitPosition(index, count);
  assert.ok(position.kind === 'position');
  return position;
}

const child = leftChild(at(1, 4));
assert.equal(child.kind === 'child' && child.position.index, 3);
assert.deepEqual(rightChild(at(3, 4)), { kind: 'absent' });
const above = parent(at(6, 7));
assert.equal(above.kind === 'parent' && above.position.index, 2);
assert.deepEqual(parent(at(0, 1)), { kind: 'root' });

const LARGEST = 4_294_967_295;
const edges = [2 ** 31 - 2, 2 ** 31 - 1, 2 ** 31, 2 ** 32 - 2].map((index) => {
  const left = leftChild(at(index, LARGEST));
  const up = parent(at(index, LARGEST));
  return [
    left.kind === 'child' ? left.position.index : left.kind,
    up.kind === 'parent' ? up.position.index : up.kind,
  ];
});
assert.deepEqual(edges, [
  [2 ** 32 - 3, 2 ** 30 - 2],
  ['absent', 2 ** 30 - 1],
  ['absent', 2 ** 30 - 1],
  ['absent', 2 ** 31 - 2],
]);

function reachedFromRoot(length: number): number[] {
  const reached: number[] = [];
  const pending = length > 0 ? [at(0, length)] : [];
  for (let next = pending.pop(); next !== undefined; next = pending.pop()) {
    reached.push(next.index);
    for (const outcome of [leftChild(next), rightChild(next)]) {
      assert.notEqual(outcome.kind, 'refused');
      pending.push(...(outcome.kind === 'child' ? [outcome.position] : []));
    }
  }
  return reached.toSorted((a, b) => a - b);
}

for (let length = 0; length <= 64; length += 1) {
  const every = Array.from({ length }, (_unused, index) => index);
  assert.deepEqual(reachedFromRoot(length), every, `descent in a row of ${String(length)}`);
  for (const index of every) {
    let outcome = parent(at(index, length));
    for (let steps = 0; outcome.kind === 'parent' && steps < 64; steps += 1) {
      outcome = parent(outcome.position);
    }
    assert.equal(outcome.kind, 'root', `climb from ${String(index)} of ${String(length)}`);
  }
}

process.stdout.write(
  'behaviour: documented examples hold, the largest row is exact at the 32-bit edge, and every row up to 64 is walked and climbed\n',
);
