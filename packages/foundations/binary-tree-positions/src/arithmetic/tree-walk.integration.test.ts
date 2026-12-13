/**
 * Behaviour a user of the unit relies on, with the three functions working
 * together: the child functions walk a whole tree from its root, and the
 * parent function climbs back to it through the right ancestors.
 *
 * It runs against the source in `pnpm test`, with positions that admission
 * passed. The smoke in `smoke-tests/` walks whole trees from the root and
 * climbs back, as a user would, against the packed and installed package.
 *
 * The oracle is independent of the arithmetic under test: position `i` is
 * node `i + 1` in level order, and the binary digits of `i + 1` after the
 * leading 1 spell the turns from the root (0 left, 1 right). So the depth of
 * `i` is the number of those digits, and its ancestors are the positions
 * named by the shorter prefixes of those digits.
 *
 * Sizes: every tree from 0 to 1024 nodes is walked in full. That covers
 * every depth from 0 to 10 and every way the last level can be filled at
 * each of those depths, including the complete trees (2^k - 1 nodes) and
 * those one node either side of them, which is where an off-by-one in a
 * child or parent relation shows. The 32-bit edge cannot be reached by
 * small trees, so five lengths at that edge (2^31 - 1, 2^31, 2^31 + 1,
 * 2^32 - 2 and 2^32 - 1) are checked on fixed samples of their positions:
 * the first and last 64, and 64 around each of 2^30 and 2^31.
 */
import assert from 'node:assert/strict';

import { admitCount, admitPosition, type Position } from '@oaknational/foundations-admission';
import { describe, expect, it } from 'vitest';

import { leftChild, parent, rightChild, type ChildOutcome } from './arithmetic.js';

const LARGEST_SMALL_TREE = 1024;
const EDGE_LENGTHS = [2 ** 31 - 1, 2 ** 31, 2 ** 31 + 1, 2 ** 32 - 2, 2 ** 32 - 1];

/** A position admission passed; a refusal here is a broken fixture, and the assertion fails the test. */
function at(index: number, length: number): Position {
  const count = admitCount(length);
  assert.ok(count.kind === 'count', `fixture count ${String(length)} was refused`);
  const position = admitPosition(index, count);
  assert.ok(position.kind === 'position', `fixture position ${String(index)} was refused`);
  return position;
}

function range(start: number, end: number): number[] {
  return Array.from({ length: end - start }, (_unused, offset) => start + offset);
}

/** The turns from the root to a position: the binary digits of `index + 1` after the first. */
function turnsTo(index: number): string {
  return (index + 1).toString(2).slice(1);
}

/** The ancestors of a position, nearest first, read from the prefixes of its turns. */
function ancestorsOf(index: number): number[] {
  const turns = turnsTo(index);
  return range(0, turns.length)
    .map((depth) => Number.parseInt(`1${turns.slice(0, depth)}`, 2) - 1)
    .toReversed();
}

/**
 * The positions passed through climbing from a position by the parent
 * function, nearest first, and how the climb ended. The cap only stops a
 * broken parent function from looping; a sound one needs at most 31 steps.
 */
function climbToRoot(index: number, length: number): { path: number[]; ending: string } {
  const path: number[] = [];
  let outcome = parent(at(index, length));
  while (outcome.kind === 'parent' && path.length < 64) {
    path.push(outcome.position.index);
    outcome = parent(outcome.position);
  }
  return { path, ending: outcome.kind };
}

/** One turn down by the child functions; undefined once lost. */
function turnFrom(from: Position | undefined, turn: string): Position | undefined {
  if (from === undefined) {
    return undefined;
  }
  const outcome: ChildOutcome = turn === '0' ? leftChild(from) : rightChild(from);
  return outcome.kind === 'child' ? outcome.position : undefined;
}

/** Follow the turns from the root by the child functions; NaN if lost. */
function descendTo(index: number, length: number): number {
  let reached: Position | undefined = at(0, length);
  for (const turn of turnsTo(index)) {
    reached = turnFrom(reached, turn);
  }
  return reached?.index ?? Number.NaN;
}

function edgeSamples(length: number): number[] {
  const samples = [
    ...range(0, 64),
    ...range(2 ** 30 - 32, 2 ** 30 + 32),
    ...range(2 ** 31 - 32, 2 ** 31 + 32),
    ...range(length - 64, length),
  ];
  return [...new Set(samples)].filter((index) => index < length);
}

// One test per size, so that a failure names the size and its difference
// stays small enough to print.
describe.each(range(0, LARGEST_SMALL_TREE + 1))('a tree of %i nodes', (length) => {
  it("the root is no position's child and every other position is the child of exactly one; a missing child is absent, never refused", () => {
    const outcomes = range(0, length).flatMap((index) => [
      leftChild(at(index, length)),
      rightChild(at(index, length)),
    ]);
    const children = outcomes.flatMap((outcome) =>
      outcome.kind === 'child' ? [outcome.position.index] : [],
    );

    expect(children.toSorted((a, b) => a - b)).toEqual(range(1, length));
    expect(outcomes.filter((outcome) => outcome.kind === 'refused')).toEqual([]);
  });

  // Each position being someone's child once does not make it reachable: two
  // positions could swap children and leave a cycle cut off from the root. So
  // every position is also reached by descent, following the turns the
  // oracle reads from its level-order number.
  it('walking down from the root by the child functions reaches every position by the turns that name it', () => {
    // One expectation per position, as for the climb below.
    expect.assertions(length);
    for (const index of range(0, length)) {
      expect(descendTo(index, length), `descent to ${String(index)}`).toBe(index);
    }
  });

  it('climbing by the parent function from every position passes through its ancestors and ends at the root', () => {
    // One expectation per position, so that a failure names the first wrong
    // position and prints one small difference rather than a whole tree's.
    expect.assertions(length);
    for (const index of range(0, length)) {
      expect(climbToRoot(index, length), `climb from ${String(index)}`).toEqual({
        path: ancestorsOf(index),
        ending: 'root',
      });
    }
  });
});

describe.each(EDGE_LENGTHS)('a tree of %i nodes, on sampled positions', (length) => {
  const samples = edgeSamples(length);

  it('walking down from the root by the child functions reaches each sampled position', () => {
    expect(samples.map((index) => descendTo(index, length))).toEqual(samples);
  });

  it('climbing by the parent function from each sampled position passes through its ancestors and ends at the root', () => {
    for (const index of samples) {
      expect(climbToRoot(index, length), `climb from ${String(index)}`).toEqual({
        path: ancestorsOf(index),
        ending: 'root',
      });
    }
  });

  it('the last position has no children', () => {
    expect([leftChild(at(length - 1, length)), rightChild(at(length - 1, length))]).toEqual([
      { kind: 'absent' },
      { kind: 'absent' },
    ]);
  });
});
