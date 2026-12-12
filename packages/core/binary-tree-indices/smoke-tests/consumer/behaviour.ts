/**
 * What a user of BinaryTreeIndices does with it, run under plain `node` in
 * the packed consumer against the installed package: each documented
 * example's call with its stated result, then whole trees walked down from
 * the root and climbed back to it.
 *
 * Copied into the consumer by `../packed-consumer.smoke.ts`; it imports the
 * unit only through `./unit.js`.
 */
import assert from 'node:assert/strict';

import { leftChild, MAXIMUM_LENGTH, parent, rightChild, type ParentOutcome } from './unit.js';

/** Tree sizes walked whole: every size to 64, then a few larger ones. */
const WALKED_SIZES = [...Array.from({ length: 64 }, (_, i) => i + 1), 100, 255, 256, 1000];

/** Each documented example's runtime call, with its stated result. */
function documentedExampleCalls(): number {
  assert.deepEqual(parent(MAXIMUM_LENGTH - 1, MAXIMUM_LENGTH), {
    kind: 'parent',
    index: 2147483646,
  });
  assert.deepEqual(parent(0, MAXIMUM_LENGTH + 1), {
    kind: 'rejected',
    reason: 'length-out-of-range',
  });
  assert.deepEqual(leftChild(0, 2), { kind: 'child', index: 1 });
  assert.deepEqual(leftChild(0, 1), { kind: 'absent' });
  assert.deepEqual(leftChild(0, Number.NaN), { kind: 'rejected', reason: 'length-not-integer' });
  assert.deepEqual(rightChild(2147483646, MAXIMUM_LENGTH), { kind: 'child', index: 4294967294 });
  assert.deepEqual(rightChild(2147483647, MAXIMUM_LENGTH), { kind: 'absent' });
  assert.deepEqual(rightChild(0.5, 4), { kind: 'rejected', reason: 'index-not-integer' });
  assert.deepEqual(parent(2147483649, MAXIMUM_LENGTH), { kind: 'parent', index: 1073741824 });
  assert.deepEqual(parent(2147483650, MAXIMUM_LENGTH), { kind: 'parent', index: 1073741824 });
  assert.deepEqual(parent(4, 4), { kind: 'rejected', reason: 'index-out-of-range' });
  assert.deepEqual(leftChild(4, 4), { kind: 'rejected', reason: 'index-out-of-range' });
  assert.deepEqual(rightChild(-1, 4), { kind: 'rejected', reason: 'index-out-of-range' });
  assert.deepEqual(leftChild(1, 4), { kind: 'child', index: 3 });
  assert.deepEqual(parentChain(9, 10), [4, 1, 0]);
  return 15;
}

/** The positions passed on the climb from `index` to the root. */
function parentChain(index: number, length: number): readonly number[] {
  const chain: number[] = [];
  let outcome: ParentOutcome = parent(index, length);
  while (outcome.kind === 'parent') {
    chain.push(outcome.index);
    outcome = parent(outcome.index, length);
  }
  assert.equal(
    outcome.kind,
    'root',
    `the climb from ${index} in a tree of ${length} ends at the root`,
  );
  return chain;
}

/**
 * The children of `index` in a tree of `length`, left first, each checked to
 * have `index` as its parent.
 */
function childrenOf(index: number, length: number): readonly number[] {
  const children: number[] = [];
  for (const outcome of [leftChild(index, length), rightChild(index, length)]) {
    assert.notEqual(outcome.kind, 'rejected', `${index} is a position of a tree of ${length}`);
    if (outcome.kind === 'child') {
      assert.deepEqual(
        parent(outcome.index, length),
        { kind: 'parent', index },
        `the parent of ${outcome.index}, a child of ${index}, is ${index}`,
      );
      children.push(outcome.index);
    }
  }
  return children;
}

/** Walk down from the root, then climb back from every position. */
function walkTree(length: number): void {
  const seen = new Set<number>();
  const queue = [0];
  for (let next = queue.shift(); next !== undefined; next = queue.shift()) {
    assert.ok(!seen.has(next), `${next} is reached once in a tree of ${length}`);
    seen.add(next);
    queue.push(...childrenOf(next, length));
  }
  assert.equal(seen.size, length, `the walk from the root reaches all ${length} positions`);
  for (let index = 0; index < length; index++) {
    assert.equal(
      parentChain(index, length).length,
      Math.floor(Math.log2(index + 1)),
      `${index} is as deep as its level in a tree of ${length}`,
    );
  }
}

const exampleCalls = documentedExampleCalls();
for (const length of WALKED_SIZES) {
  walkTree(length);
}
process.stdout.write(
  `behaviour: ${exampleCalls} documented example calls held; ${WALKED_SIZES.length} trees walked from the root and climbed back\n`,
);
