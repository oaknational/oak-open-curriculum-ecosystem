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
import {
  describeFailure,
  describeNote,
  runFailures,
  runNotes,
  type RunFailure,
} from './verdicts.js';

interface GraderFixture {
  readonly name: string;
  readonly passed: boolean | null;
  readonly withOnly?: boolean;
  readonly scored?: boolean;
}

const pass = (name: string): GraderFixture => ({ name, passed: true });
const fail = (name: string): GraderFixture => ({ name, passed: false });

/** A scrub that marks what it was given, so a test can tell an error passed through it. */
const scrub = (text: string): string => text.replaceAll('/plugin-dir', '<plugin>');

/** The failures of a runner result whose one case holds the given arms. */
function failuresIn(arms: Readonly<Record<string, readonly object[]>>): readonly RunFailure[] {
  const text = JSON.stringify({ costUsd: 0.1, cases: [{ name: 'case-01', arms }] });
  return runFailures(unwrapOrThrow(parseRunnerResult(text)), scrub);
}

/** What a reader is told about the with-arm's runs. */
function told(...runs: readonly object[]): readonly string[] {
  return failuresIn({ with: runs }).map(describeFailure);
}

/** What a reader is told about the with-arm's runs that passed with something to note. */
function noted(...runs: readonly object[]): readonly string[] {
  const text = JSON.stringify({ costUsd: 0.1, cases: [{ name: 'case-01', arms: { with: runs } }] });
  return runNotes(unwrapOrThrow(parseRunnerResult(text)), scrub).map(describeNote);
}

/**
 * A trigger run as a retained result records it: the turn limit reached
 * after the skill fired, so the runner recorded an error beside a score of 1
 * and a pass.
 */
const ERRORED_AFTER_PASSING = {
  score: 1,
  passed: true,
  turns: 5,
  error: 'exit 1: Reached maximum number of turns (4)',
  skippedPaidGraders: false,
  graders: [
    {
      name: 'skill-files-readable',
      passed: true,
      weight: 1,
      explanation: 'pattern absent as expected',
      withOnly: false,
      scored: true,
    },
    {
      name: 'skill-fired',
      passed: true,
      weight: 1,
      explanation: 'Skill called 1x (expected 1..∞)',
      withOnly: false,
      scored: true,
    },
  ],
};

/** One run as the runner records it: its graders, each of weight 1, and the pass the runner derives. */
function run(graders: readonly GraderFixture[], extra: object = {}): object {
  const scored = graders.filter((grader) => grader.scored !== false && grader.withOnly !== true);
  const passed = scored.length > 0 && scored.every((grader) => grader.passed === true);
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
        unjudgedAssertions: [],
        unjudgedGraders: [],
        costCeiling: false,
        scored: 5,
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

  it('passes a run whose every scored grader passed though the runner recorded an error, as the runner does, and notes the error', () => {
    expect(told(ERRORED_AFTER_PASSING)).toEqual([]);
    expect(noted(ERRORED_AFTER_PASSING, run(allPass))).toEqual([
      'case-01 with run 1: passed, with error: exit 1: Reached maximum number of turns (4)',
    ]);
  });

  it('notes nothing for a failed run: its error is told with the failure', () => {
    const errored = run(secondFails, { error: 'timed out' });
    expect(noted(errored)).toEqual([]);
    expect(told(errored)).toEqual(['case-01 with run 1: error: timed out; assertion 2']);
  });

  it('passes every error it carries through the scrub, for a failed run and for a noted one', () => {
    const error = 'cannot read /plugin-dir/evals';
    expect(told(run(secondFails, { error }))).toEqual([
      'case-01 with run 1: error: cannot read <plugin>/evals; assertion 2',
    ]);
    expect(noted(run(allPass, { error }))).toEqual([
      'case-01 with run 1: passed, with error: cannot read <plugin>/evals',
    ]);
  });

  it('calls judges skipped at the cost ceiling not judged, each assertion by number, and still names a failed free grader', () => {
    const graders = [
      fail('assertion-02'),
      fail('assertion-01'),
      fail('expected-outcome'),
      fail('skill-files-readable'),
    ];
    expect(told(run(graders, { skippedPaidGraders: true }))).toEqual([
      'case-01 with run 1: skill-files-readable; not judged (cost ceiling): assertions 1, 2, expected-outcome',
    ]);
  });

  it('decides a run with no judge from its scored graders, whatever the cost ceiling skipped', () => {
    const ceiling = { skippedPaidGraders: true };
    const fired = [pass('skill-files-readable'), pass('skill-fired')];
    expect(told(run(fired, ceiling))).toEqual([]);
    expect(told(run([pass('skill-files-readable'), fail('skill-fired')], ceiling))).toEqual([
      'case-01 with run 1: skill-fired',
    ]);
  });

  it('reports a judge that returned no verdict as not judged, by assertion number, and does not pass the run', () => {
    const graders = [
      pass('assertion-01'),
      { name: 'assertion-02', passed: null },
      fail('assertion-03'),
      pass('expected-outcome'),
    ];
    expect(told(run(graders))).toEqual([
      'case-01 with run 1: assertion 3; not judged: assertion 2',
    ]);
    const failures = failuresIn({ with: [run(graders)] });
    expect(failures.map((failure) => [failure.assertions, failure.unjudgedAssertions])).toEqual([
      [[3], [2]],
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
