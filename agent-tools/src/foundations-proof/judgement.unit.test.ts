import { describe, expect, it } from 'vitest';

import { ARMS, judge, orderOfRound } from './judgement.js';
import type { BatchTimes } from './judgement.js';

/** Both sides at one speed, their copies one per cent apart, and 5% planted. */
const EVEN: BatchTimes = {
  element: [1, 1],
  'element-copy': [1.01, 1.01],
  'by-hand': [1, 1],
  'by-hand-copy': [1.01, 1.01],
  planted: [1.055, 1.055],
};

describe('judge', () => {
  it('finds no difference between two sides at one speed', () => {
    expect(judge(EVEN)).toMatchObject({ verdict: 'no-difference', difference: 0 });
  });

  it('finds no difference where the gap is within the gap between a side and its copy', () => {
    const withinNoise = { ...EVEN, element: [1.01, 1.01], 'element-copy': [1.015, 1.015] };

    expect(judge(withinNoise).verdict).toBe('no-difference');
  });

  it('finds the element slower where the gap is wider than that', () => {
    const slower = { ...EVEN, element: [1.04, 1.04], 'element-copy': [1.04, 1.04] };

    expect(judge(slower).verdict).toBe('element-slower');
  });

  it('finds the element faster where the gap is wider than that, the other way', () => {
    const faster = { ...EVEN, element: [0.96, 0.96], 'element-copy': [0.96, 0.96] };

    expect(judge(faster).verdict).toBe('element-faster');
  });

  it('takes the noise from whichever side is the less steady', () => {
    const unsteadyByHand = { ...EVEN, 'element-copy': [1, 1], 'by-hand-copy': [1.02, 1.02] };
    const unsteadyElement = { ...EVEN, 'element-copy': [0.98, 0.98], 'by-hand-copy': [1, 1] };

    expect(judge(unsteadyByHand).noise).toBeCloseTo(0.02, 10);
    expect(judge(unsteadyElement).noise).toBeCloseTo(1 / 0.98 - 1, 10);
  });

  it('cannot judge a batch that does not see the planted difference', () => {
    const blind = { ...EVEN, planted: [1.01, 1.01] };

    expect(judge(blind).verdict).toBe('cannot-judge');
  });

  it('cannot judge such a batch even where the two sides are far apart', () => {
    const blind = { ...EVEN, element: [2, 2], 'element-copy': [2, 2], planted: [1, 1] };

    expect(judge(blind).verdict).toBe('cannot-judge');
  });

  it('pools the processes of a side before it divides', () => {
    const oneSlowProcess = {
      ...EVEN,
      element: [1, 3],
      'element-copy': [1, 3],
      'by-hand': [1, 1],
      'by-hand-copy': [1, 1],
    };

    expect(judge(oneSlowProcess)).toMatchObject({ verdict: 'element-slower', difference: 1 });
  });

  it('counts the processes of each side over 1.15 times the fastest of the batch', () => {
    const someSlow = { ...EVEN, element: [1, 1.14], 'by-hand': [1.16, 2], planted: [1.05, 1.2] };

    expect(judge(someSlow).slowProcesses).toEqual({
      element: 0,
      'element-copy': 0,
      'by-hand': 2,
      'by-hand-copy': 0,
      planted: 1,
    });
  });
});

describe('orderOfRound', () => {
  const rounds = ARMS.map((_arm, round) => orderOfRound(round));

  it('runs every side once in a round', () => {
    for (const order of rounds) {
      expect([...order].sort((one, other) => one.localeCompare(other))).toEqual(
        [...ARMS].sort((one, other) => one.localeCompare(other)),
      );
    }
  });

  it('gives every side every position once in as many rounds as there are sides', () => {
    const sidesAtPosition = ARMS.map((_arm, position) => rounds.map((order) => order[position]));

    for (const sides of sidesAtPosition) {
      expect(new Set(sides).size).toBe(ARMS.length);
    }
  });

  it('starts again after the last side', () => {
    expect(orderOfRound(ARMS.length)).toEqual(orderOfRound(0));
  });
});
