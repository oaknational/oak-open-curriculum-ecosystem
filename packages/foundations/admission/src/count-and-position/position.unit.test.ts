import assert from 'node:assert/strict';

import { describe, expect, it, onTestFinished } from 'vitest';

import { admitCount, type Count } from './count.js';
import { admitPosition, isPosition } from './position.js';

/** The edges, written out independently of the unit's own constant. */
const LARGEST = 2 ** 32 - 1;

/** A count admission passed; a refusal here is a broken fixture, and the assertion fails the test. */
function count(raw: number): Count {
  const outcome = admitCount(raw);
  assert.ok(outcome.kind === 'count', `fixture count ${String(raw)} was refused`);
  return outcome;
}

describe('admitPosition: what is admitted', () => {
  it.each([
    [0, 1],
    [3, 4],
    [2 ** 31 - 1, LARGEST],
    [2 ** 31, LARGEST],
    [2 ** 31 + 1, LARGEST],
    [LARGEST - 1, LARGEST],
  ])('admits %i within a count of %i, keeping both', (raw, within) => {
    const admitted = count(within);
    expect(admitPosition(raw, admitted)).toMatchObject({
      kind: 'position',
      index: raw,
      count: admitted,
    });
  });

  it('admits negative zero as position zero', () => {
    expect(admitPosition(-0, count(1))).toMatchObject({ kind: 'position', index: 0 });
  });
});

describe('admitPosition: what is refused, and why', () => {
  it.each([
    ['-1', -1, 4],
    ['equal to the count', 4, 4],
    ['past the count', 9, 4],
    ['0, in a count of 0', 0, 0],
    ['2^32 - 1, equal to the largest count', LARGEST, LARGEST],
  ])('refuses %s as out of range', (_name, raw, within) => {
    expect(admitPosition(raw, count(within))).toEqual({
      kind: 'refused',
      reason: 'position-out-of-range',
    });
  });

  it.each([
    ['a fraction', 0.5],
    ['NaN', Number.NaN],
    ['Infinity', Number.POSITIVE_INFINITY],
    ['-Infinity', Number.NEGATIVE_INFINITY],
    ['a numeric string', '1'],
    ['null', null],
    ['an object shaped like a position', { kind: 'position', index: 1 }],
  ])('refuses %s as not a whole number', (_name, raw) => {
    expect(admitPosition(raw, count(4))).toEqual({ kind: 'refused', reason: 'position-not-whole' });
  });

  it('refuses a copy of a count as not admitted', () => {
    expect(admitPosition(1, structuredClone(count(4)))).toEqual({
      kind: 'refused',
      reason: 'count-not-admitted',
    });
  });

  it('tests the count before the position', () => {
    expect([
      admitPosition('1', structuredClone(count(4))),
      admitPosition(Number.POSITIVE_INFINITY, count(4)),
    ]).toEqual([
      { kind: 'refused', reason: 'count-not-admitted' },
      { kind: 'refused', reason: 'position-not-whole' },
    ]);
  });
});

describe('isPosition: only admission makes a position', () => {
  it('recognises a position that admission passed', () => {
    expect(isPosition(admitPosition(0, count(1)))).toBe(true);
  });

  it.each([
    ['a refusal', admitPosition(1, count(1))],
    ['a number', 0],
    ['null', null],
    ['a count', count(1)],
    ['an object shaped like a position', { kind: 'position', index: 0 }],
  ])('does not recognise %s', (_name, candidate) => {
    expect(isPosition(candidate)).toBe(false);
  });

  it('does not recognise a structured copy of a position', () => {
    expect(isPosition(structuredClone(admitPosition(0, count(1))))).toBe(false);
  });

  it('does not recognise a position made by the constructor of an admitted one', () => {
    const admitted = admitPosition(0, count(1));
    assert.ok(admitted.kind === 'position');
    const forged: unknown = Reflect.construct(admitted.constructor, [0, admitted.count, undefined]);
    expect(isPosition(forged)).toBe(false);
  });

  it('keeps refusing a lookalike after the recogniser on the class is replaced', () => {
    const { constructor } = admitPosition(0, count(1));
    const original = Object.getOwnPropertyDescriptor(constructor, 'recognises');
    assert.ok(original);
    onTestFinished(() => {
      Object.defineProperty(constructor, 'recognises', original);
    });
    Object.defineProperty(constructor, 'recognises', { value: () => true });
    expect(isPosition({ kind: 'position', index: 0, count: count(1) })).toBe(false);
  });

  it('is frozen', () => {
    const position = admitPosition(0, count(1));
    expect(Object.isFrozen(position)).toBe(true);
  });
});
