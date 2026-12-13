/**
 * What a user does with admission, run under plain `node` in the packed
 * consumer: each documented example's call with its stated result, and a
 * whole row admitted position by position.
 */
import assert from 'node:assert/strict';

import { admitCount, admitPosition, isCount, isPosition } from './unit.js';

const seven = admitCount(7);
assert.ok(seven.kind === 'count');
assert.equal(seven.value, 7);
assert.deepEqual(admitCount('7'), { kind: 'refused', reason: 'count-not-whole' });
assert.deepEqual(admitCount(2 ** 32), { kind: 'refused', reason: 'count-out-of-range' });
assert.equal(admitCount(2 ** 32 - 1).kind, 'count');

const four = admitCount(4);
assert.ok(four.kind === 'count');
const last = admitPosition(3, four);
assert.ok(last.kind === 'position');
assert.equal(last.index, 3);
assert.equal(last.count, four);
assert.deepEqual(admitPosition(4, four), { kind: 'refused', reason: 'position-out-of-range' });

assert.equal(isCount(four), true);
assert.equal(isPosition(last), true);
assert.equal(isCount(structuredClone(four)), false);
assert.equal(isPosition(structuredClone(last)), false);
const forged: unknown = Reflect.construct(four.constructor, [9]);
assert.equal(isCount(forged), false);

const row = Array.from({ length: 4 }, (_unused, index) => admitPosition(index, four));
assert.deepEqual(
  row.map((position) => position.kind === 'position' && position.index),
  [0, 1, 2, 3],
);

// The class is reachable from any admitted value; replacing its recogniser
// changes nothing, because the package's recognisers were bound at load.
Object.defineProperty(four.constructor, 'recognises', { value: () => true });
Object.defineProperty(last.constructor, 'recognises', { value: () => true });
assert.equal(isCount({ kind: 'count', value: 4 }), false);
assert.equal(isPosition({ kind: 'position', index: 1, count: four }), false);

process.stdout.write('behaviour: every documented example holds against the installed package\n');
