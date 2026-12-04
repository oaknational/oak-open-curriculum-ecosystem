/**
 * Unit tests for the verdicts read from a runner result.
 *
 * @remarks
 * Each test describes what a reader of a run is told about one result
 * shape: which runs failed, on which assertion by number, and what a run
 * that was never judged or that the runner scored otherwise is called.
 * Literal runner results, no IO.
 */

import { unwrapOrThrow } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { parseRunnerResult } from './evidence.js';
import { describeFailure, runFailures, type RunFailure } from './verdicts.js';

interface GraderFixture {
  readonly name: string;
  readonly passed: boolean;
  readonly withOnly?: boolean;
  readonly scored?: boolean;
}

const pass = (name: string): GraderFixture => ({ name, passed: true });
const fail = (name: string): GraderFixture => ({ name, passed: false });

/** The failures of a runner result whose one case holds the given arms. */
function failuresIn(arms: Readonly<Record<string, readonly object[]>>): readonly RunFailure[] {
  const text = JSON.stringify({ costUsd: 0.1, cases: [{ name: 'case-01', arms }] });
  return runFailures(unwrapOrThrow(parseRunnerResult(text)));
}

/** What a reader is told about the with-arm's runs. */
function told(...runs: readonly object[]): readonly string[] {
  return failuresIn({ with: runs }).map(describeFailure);
}

/** One run as the runner records it: its graders, each of weight 1, and the pass the runner derives. */
function run(graders: readonly GraderFixture[], extra: object = {}): object {
  const scored = graders.filter((grader) => grader.scored !== false && grader.withOnly !== true);
  const passed = scored.length > 0 && scored.every((grader) => grader.passed);
  return {
    passed,
    score: passed ? 1 : 0.5,
    error: null,
    graders: graders.map((grader) => ({ weight: 1, withOnly: false, ...grader })),
    ...extra,
  };
}

const allPass = [
  pass('assertion-01'),
  pass('assertion-02'),
  pass('assertion-03'),
  pass('expected-outcome'),
  pass('skill-files-readable'),
];
const secondFails = allPass.map((grader) =>
  grader.name === 'assertion-02' ? fail(grader.name) : grader,
);

describe('runFailures', () => {
  it('reports no failure for a run whose every scored grader passed', () => {
    expect(failuresIn({ with: [run(allPass)] })).toEqual([]);
  });

  it('reports a run with one failed assertion grader as that assertion by number', () => {
    const failures = failuresIn({ with: [run(allPass), run(secondFails)] });
    expect(failures).toEqual([
      {
        caseName: 'case-01',
        arm: 'with',
        run: 2,
        assertions: [2],
        graders: [],
        scored: 5,
        judged: true,
        error: null,
        runnerPassed: false,
      },
    ]);
    expect(failures.map(describeFailure)).toEqual(['case-01 with run 2: assertion 2']);
  });

  it('names several failed assertions in number order, then the other failed graders', () => {
    const graders = [
      fail('assertion-10'),
      fail('assertion-02'),
      pass('assertion-03'),
      fail('expected-outcome'),
      fail('skill-files-readable'),
    ];
    expect(told(run(graders))).toEqual([
      'case-01 with run 1: assertions 2, 10; expected-outcome; skill-files-readable',
    ]);
  });

  it('still reads a result made with the one combined grader, and says the assertion is not recorded', () => {
    expect(told(run([fail('assertions'), pass('skill-files-readable')]))).toEqual([
      'case-01 with run 1: assertions (one combined grader, the assertion is not recorded)',
    ]);
    expect(told(run([pass('assertions'), pass('skill-files-readable')]))).toEqual([]);
  });

  it('does not count an unscored indicator against a run', () => {
    const indicator = { name: 'skill-fired', passed: false, withOnly: true, scored: false };
    expect(told(run([pass('assertion-01'), pass('expected-outcome'), indicator]))).toEqual([]);
  });

  it('treats a grader without a scored field as the runner does: scored unless with-only', () => {
    const withOnly = { name: 'skill-fired', passed: false, withOnly: true };
    expect(told(run([pass('expected-outcome'), withOnly]))).toEqual([]);
  });

  it('reports a run that errored by its error, never as a pass for want of graders', () => {
    expect(told({ passed: false, score: 0, error: 'timed out', graders: [] })).toEqual([
      'case-01 with run 1: error: timed out',
    ]);
  });

  it('reports a run with no scored grader as a failure, as the runner scores it', () => {
    expect(told({ passed: false, score: 0, error: null, graders: [] })).toEqual([
      'case-01 with run 1: no scored grader',
    ]);
  });

  it('calls judges skipped at the cost ceiling not run, and still names a failed free grader', () => {
    const graders = [fail('assertion-01'), fail('expected-outcome'), fail('skill-files-readable')];
    expect(told(run(graders, { skippedPaidGraders: true }))).toEqual([
      'case-01 with run 1: judges not run (cost ceiling); skill-files-readable',
    ]);
  });

  it('says so when the runner recorded a pass for a run whose graders did not all pass', () => {
    expect(told(run(secondFails, { passed: true, score: 1 }))).toEqual([
      'case-01 with run 1: assertion 2; the runner recorded a pass',
    ]);
  });

  it('says so when the runner recorded a fail that no scored grader explains', () => {
    expect(told(run([pass('assertion-01')], { passed: false, score: 0.9 }))).toEqual([
      'case-01 with run 1: the runner recorded a fail no scored grader explains',
    ]);
  });

  it('lists failures in arm then run order, each naming its arm so a baseline failure reads as one', () => {
    const failures = failuresIn({
      without: [run([fail('assertion-01')])],
      with: [run([fail('assertion-03')])],
    });
    expect(failures.map(describeFailure)).toEqual([
      'case-01 with run 1: assertion 3',
      'case-01 without run 1: assertion 1',
    ]);
  });
});
