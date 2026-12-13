import assert from 'node:assert/strict';

import { describe, expect, it, onTestFinished } from 'vitest';

import { admitCount, isCount } from './count.js';

/** The edges, written out independently of the unit's own constant. */
const LARGEST = 2 ** 32 - 1;

describe('admitCount: what is admitted', () => {
  it.each([0, 1, 2, 2 ** 31 - 1, 2 ** 31, 2 ** 31 + 1, 2 ** 32 - 2, LARGEST])(
    'admits %i and keeps its value',
    (raw) => {
      expect(admitCount(raw)).toMatchObject({ kind: 'count', value: raw });
    },
  );

  it('admits negative zero as zero', () => {
    expect(admitCount(-0)).toMatchObject({ kind: 'count', value: 0 });
  });
});

describe('admitCount: what is refused, and why', () => {
  it.each([
    ['2^32, one past the bound', 2 ** 32],
    ['2^53, far past the bound', 2 ** 53],
    ['-1', -1],
    ['-(2^32)', -(2 ** 32)],
  ])('refuses %s as out of range', (_name, raw) => {
    expect(admitCount(raw)).toEqual({ kind: 'refused', reason: 'count-out-of-range' });
  });

  it.each([
    ['a fraction', 1.5],
    ['a fraction past the bound', LARGEST + 0.5],
    ['NaN', Number.NaN],
    ['Infinity', Number.POSITIVE_INFINITY],
    ['-Infinity', Number.NEGATIVE_INFINITY],
    ['a numeric string', '7'],
    ['a bigint', 7n],
    ['a boolean', true],
    ['null', null],
    ['undefined', undefined],
    ['a boxed number', Object(7)],
    ['an object shaped like a count', { kind: 'count', value: 7 }],
  ])('refuses %s as not a whole number', (_name, raw) => {
    expect(admitCount(raw)).toEqual({ kind: 'refused', reason: 'count-not-whole' });
  });
});

describe('isCount: only admission makes a count', () => {
  it('recognises a count that admission passed', () => {
    expect(isCount(admitCount(3))).toBe(true);
  });

  it.each([
    ['a refusal', admitCount(-1)],
    ['a number', 3],
    ['null', null],
    ['undefined', undefined],
    ['an object shaped like a count', { kind: 'count', value: 3 }],
  ])('does not recognise %s', (_name, candidate) => {
    expect(isCount(candidate)).toBe(false);
  });

  it('does not recognise a structured copy of a count', () => {
    expect(isCount(structuredClone(admitCount(3)))).toBe(false);
  });

  it('does not recognise a count made by the constructor of an admitted one', () => {
    const admitted = admitCount(3);
    const forged: unknown = Reflect.construct(admitted.constructor, [99, undefined]);
    expect(isCount(forged)).toBe(false);
  });

  it('keeps refusing a lookalike after the recogniser on the class is replaced', () => {
    const { constructor } = admitCount(3);
    const original = Object.getOwnPropertyDescriptor(constructor, 'recognises');
    assert.ok(original);
    onTestFinished(() => {
      Object.defineProperty(constructor, 'recognises', original);
    });
    Object.defineProperty(constructor, 'recognises', { value: () => true });
    expect(isCount({ kind: 'count', value: 3 })).toBe(false);
  });

  it('is frozen', () => {
    const count = admitCount(3);
    expect(Object.isFrozen(count)).toBe(true);
  });
});
