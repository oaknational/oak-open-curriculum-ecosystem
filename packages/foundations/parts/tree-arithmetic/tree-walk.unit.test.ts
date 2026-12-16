/**
 * The arithmetic against an account of the tree that does no arithmetic of its
 * kind: place `i` is node `i + 1` counted a level at a time from the root, and
 * the binary digits of `i + 1` after the first spell the turns that lead to it,
 * 0 for left and 1 for right. A child's name is its parent's and one turn more.
 */
import { expect, it } from 'vitest';

import { firstLeafOf, leftChildOf, MAX_TREE_INDEX, parentOf } from './index.js';

interface TreeArithmetic {
  readonly parentOf: (index: number) => number;
  readonly leftChildOf: (index: number) => number;
  readonly rightChildOf: (index: number) => number;
}

const REAL: TreeArithmetic = {
  parentOf,
  leftChildOf,
  rightChildOf: (index) => leftChildOf(index) + 1,
};

function range(start: number, end: number): number[] {
  return Array.from(Array.from({ length: end - start }).keys(), (offset) => start + offset);
}

function turnsTo(index: number): string {
  return (index + 1).toString(2).slice(1);
}

function placeAt(turns: string): number {
  return Number.parseInt(`1${turns}`, 2) - 1;
}

function countBelow(limit: number, places: readonly number[]): number {
  return places.filter((place) => place < limit).length;
}

/** Every place of a tree of 1,024 but the root, and then those around each power of two. */
const SMALL_TREE = range(1, 1024);
const EVERY_SCALE = range(10, 33)
  .flatMap((power) => range(2 ** power - 64, 2 ** power + 64))
  .filter((index) => index <= MAX_TREE_INDEX);

/** The parent and the two children of each place, by the turns that lead to it. */
function namedFamilies(places: readonly number[]): number[][] {
  return places.map((index) => {
    const turns = turnsTo(index);
    return [placeAt(turns.slice(0, -1)), placeAt(`${turns}0`), placeAt(`${turns}1`)];
  });
}

/** The same three, by a tree's arithmetic. */
function computedFamilies(tree: TreeArithmetic, places: readonly number[]): number[][] {
  return places.map((index) => [
    tree.parentOf(index),
    tree.leftChildOf(index),
    tree.rightChildOf(index),
  ]);
}

it('every place of a tree of 1,024 has the parent and the children its turns name', () => {
  expect(computedFamilies(REAL, SMALL_TREE)).toEqual(namedFamilies(SMALL_TREE));
});

it('so has every place around a power of two, to the end of the longest row', () => {
  expect(computedFamilies(REAL, EVERY_SCALE)).toEqual(namedFamilies(EVERY_SCALE));
});

it.each([
  { fault: 'a signed parent', parentOf: (index: number): number => (index - 1) >> 1 },
  { fault: 'a 32-bit left child', leftChildOf: (index: number): number => (2 * index + 1) >>> 0 },
  { fault: 'a 32-bit right child', rightChildOf: (index: number): number => (2 * index + 2) >>> 0 },
])('the places of every scale show $fault, and a small tree does not', (faulty) => {
  const tree: TreeArithmetic = { ...REAL, ...faulty };

  expect(computedFamilies(tree, SMALL_TREE)).toEqual(namedFamilies(SMALL_TREE));
  expect(computedFamilies(tree, EVERY_SCALE)).not.toEqual(namedFamilies(EVERY_SCALE));
});

it('in a tree of any size to 1,024, the places before the first leaf are those with a child', () => {
  const sizes = range(0, 1025);
  const leftChildren = range(0, 1024).map((index) => placeAt(`${turnsTo(index)}0`));
  const parents = sizes.map((size) => countBelow(size, leftChildren));

  expect(sizes.map((size) => firstLeafOf(size))).toEqual(parents);
});

it.each([2 ** 31 - 1, 2 ** 31, 2 ** 31 + 1, 2 ** 32 - 2, 2 ** 32 - 1])(
  'in a row of %i the first leaf has no child, and the place before it has one',
  (length) => {
    const leaf = firstLeafOf(length);

    expect(placeAt(`${turnsTo(leaf)}0`)).toBeGreaterThanOrEqual(length);
    expect(placeAt(`${turnsTo(leaf - 1)}0`)).toBeLessThan(length);
  },
);
