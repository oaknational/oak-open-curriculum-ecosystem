import { typeSafeKeys } from '@oaknational/type-helpers';

import type { RunnerResult, RunnerRun } from './evidence.js';
import {
  assertionNumberOf,
  COMBINED_ASSERTIONS_GRADER,
  EXPECTED_OUTCOME_GRADER,
} from './graders.js';

/**
 * The verdicts a runner result carries, read grader by grader: which runs
 * failed, and on which assertion.
 *
 * @remarks
 * The runner passes a run at a score of 1, the weight of its passed scored
 * graders over the weight of all of them, and scores a run with no scored
 * grader 0 (read from the binary of runner 2.1.336). The verdict is the
 * scored graders' alone: a run that reached its turn limit after every
 * scored grader passed carries an error and is still a pass. This module
 * derives the same verdict from the graders themselves, so a failed run
 * names the assertion graders that failed by number, a run that passed with
 * an error is a note and never a failure, and where the runner's recorded
 * pass differs from the derived one the failure says so and neither is
 * hidden. A with-only grader is an indicator the runner does not score, and
 * is not counted here either.
 *
 * A judge with no verdict is told apart from one that failed: the judges
 * the runner skipped at the cost ceiling, and any scored grader whose pass
 * is recorded as null, are not judged. Either way the run does not pass.
 *
 * A result retained before each assertion had its own judge carries one
 * grader named `assertions`. It is read the same way; its failure is
 * reported as the combined grader, since which assertion failed was never
 * recorded.
 *
 * Pure.
 *
 * @packageDocumentation
 */

/** One run that did not pass, and why. */
export interface RunFailure {
  readonly caseName: string;
  readonly arm: string;
  /** The run's position in its arm, counted from 1. */
  readonly run: number;
  /** The numbers of the assertions whose judges failed, ascending. */
  readonly assertions: readonly number[];
  /** Every other scored grader that failed, by name, in name order. */
  readonly graders: readonly string[];
  /** The numbers of the assertions whose judges gave no verdict, ascending. */
  readonly unjudgedAssertions: readonly number[];
  /** Every other scored grader that gave no verdict, by name, in name order. */
  readonly unjudgedGraders: readonly string[];
  /** Whether the runner skipped the run's judges at the cost ceiling. */
  readonly costCeiling: boolean;
  /** How many graders the runner scored for the run; with none, the runner scores it 0. */
  readonly scored: number;
  /** The error the runner recorded for the run, or null. */
  readonly error: string | null;
  /** The pass the runner itself recorded, or null when it recorded none. */
  readonly runnerPassed: boolean | null;
}

/** One run that passed, every scored grader passing, though the runner recorded an error for it. */
export interface RunNote {
  readonly caseName: string;
  readonly arm: string;
  /** The run's position in its arm, counted from 1. */
  readonly run: number;
  readonly error: string;
}

type Grader = NonNullable<RunnerRun['graders']>[number];

const byName = (a: string, b: string): number => a.localeCompare(b, 'en');

/** Whether a grader of this name is a judge, which the runner skips at the cost ceiling. */
function isJudge(name: string): boolean {
  return (
    assertionNumberOf(name) !== undefined ||
    name === EXPECTED_OUTCOME_GRADER ||
    name === COMBINED_ASSERTIONS_GRADER
  );
}

/** The graders the runner scored for a run: every grader not marked unscored, a with-only one being unscored by default. */
function scoredGraders(run: RunnerRun): readonly Grader[] {
  return (run.graders ?? []).filter((grader) => grader.scored ?? grader.withOnly !== true);
}

/**
 * What makes a runner's text fit to publish. The runner's error can name
 * the temporary plugin directory or a home directory, and a verdict is
 * written to the manifest, so every error a verdict carries passes through
 * this first.
 */
type Scrub = (text: string) => string;

/** The error the runner recorded for a run, scrubbed, or null when it recorded none. */
function errorOf(run: RunnerRun, scrub: Scrub): string | null {
  return run.error === undefined || run.error === null || run.error === ''
    ? null
    : scrub(run.error);
}

/** The assertion numbers among grader names, ascending, and the other names in name order. */
function split(names: readonly string[]): {
  readonly numbers: readonly number[];
  readonly others: readonly string[];
} {
  return {
    numbers: names
      .map(assertionNumberOf)
      .filter((number) => number !== undefined)
      .toSorted((a, b) => a - b),
    others: names.filter((name) => assertionNumberOf(name) === undefined).toSorted(byName),
  };
}

/** What is left of a failure once its place is known. */
type Reasons = Omit<RunFailure, 'caseName' | 'arm' | 'run'>;

/** Why a run did not pass, or undefined when it passed by its scored graders and by the runner's record. */
function reasonsOf(run: RunnerRun, scrub: Scrub): Reasons | undefined {
  const scored = scoredGraders(run);
  const short = scored.filter((grader) => grader.passed !== true);
  const costCeiling =
    run.skippedPaidGraders === true && short.some((grader) => isJudge(grader.name));
  const noVerdict = (grader: Grader): boolean =>
    typeof grader.passed !== 'boolean' || (costCeiling && isJudge(grader.name));
  const runnerPassed = run.passed ?? null;
  if (scored.length > 0 && short.length === 0 && runnerPassed !== false) {
    return undefined;
  }
  const failed = split(short.filter((grader) => !noVerdict(grader)).map((grader) => grader.name));
  const unjudged = split(short.filter(noVerdict).map((grader) => grader.name));
  return {
    assertions: failed.numbers,
    graders: failed.others,
    unjudgedAssertions: unjudged.numbers,
    unjudgedGraders: unjudged.others,
    costCeiling,
    scored: scored.length,
    error: errorOf(run, scrub),
    runnerPassed,
  };
}

/** One entry per run a reading answers for, in case, arm and run order. */
function perRun<T>(
  result: RunnerResult,
  read: (run: RunnerRun) => T | undefined,
): readonly (T & { readonly caseName: string; readonly arm: string; readonly run: number })[] {
  return result.cases.flatMap((evalCase) =>
    typeSafeKeys(evalCase.arms)
      .toSorted(byName)
      .flatMap((arm) =>
        (evalCase.arms[arm] ?? []).flatMap((run, index) => {
          const reading = read(run);
          return reading === undefined
            ? []
            : [{ caseName: evalCase.name, arm, run: index + 1, ...reading }];
        }),
      ),
  );
}

/** Every run that did not pass, in case, arm and run order, each error scrubbed. */
export function runFailures(result: RunnerResult, scrub: Scrub): readonly RunFailure[] {
  return perRun(result, (run) => reasonsOf(run, scrub));
}

/** Every run that passed though the runner recorded an error for it, in case, arm and run order, each error scrubbed. */
export function runNotes(result: RunnerResult, scrub: Scrub): readonly RunNote[] {
  return perRun(result, (run) => {
    const error = errorOf(run, scrub);
    return error === null || reasonsOf(run, scrub) !== undefined ? undefined : { error };
  });
}

/** A grader as a reader is told of it. */
function graderLabel(name: string): string {
  return name === COMBINED_ASSERTIONS_GRADER
    ? 'assertions (one combined grader, the assertion is not recorded)'
    : name;
}

/** Assertions by number, then other graders by label, or nothing when there are none. */
function named(numbers: readonly number[], others: readonly string[]): readonly string[] {
  const noun = numbers.length === 1 ? 'assertion' : 'assertions';
  return [
    ...(numbers.length === 0 ? [] : [`${noun} ${numbers.join(', ')}`]),
    ...others.map(graderLabel),
  ];
}

/** The causes a failure names, in the order a reader is told them. */
function causesOf(failure: RunFailure): readonly string[] {
  const unjudged = named(failure.unjudgedAssertions, failure.unjudgedGraders);
  const why = failure.costCeiling ? 'not judged (cost ceiling)' : 'not judged';
  return [
    ...(failure.error === null ? [] : [`error: ${failure.error}`]),
    ...named(failure.assertions, failure.graders),
    ...(unjudged.length === 0 ? [] : [`${why}: ${unjudged.join(', ')}`]),
  ];
}

/** One line for a failed run: the case, the arm, the run, and what failed, each assertion by number. */
export function describeFailure(failure: RunFailure): string {
  const causes = causesOf(failure);
  const unexplained =
    failure.scored === 0
      ? 'no scored grader'
      : 'the runner recorded a fail no scored grader explains';
  const explained = causes.length > 0 ? causes : [unexplained];
  const disagreement = failure.runnerPassed === true ? ['the runner recorded a pass'] : [];
  return `${failure.caseName} ${failure.arm} run ${failure.run}: ${[...explained, ...disagreement].join('; ')}`;
}

/** One line for a run that passed with an error. */
export function describeNote(note: RunNote): string {
  return `${note.caseName} ${note.arm} run ${note.run}: passed, with error: ${note.error}`;
}
