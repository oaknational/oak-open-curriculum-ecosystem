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
 * grader 0 (read from the binary of runner 2.1.336). This module derives the
 * same verdict from the graders themselves, so a failed run names the
 * assertion graders that failed by number, and where the runner's recorded
 * pass differs from the derived one the failure says so and neither is
 * hidden. A with-only grader is an indicator the runner does not score, and
 * is not counted here either.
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
  /** How many graders the runner scored for the run; with none, the runner scores it 0. */
  readonly scored: number;
  /** False when the runner skipped the judges at the cost ceiling: no assertion was judged. */
  readonly judged: boolean;
  /** The error the runner recorded for the run, or null. */
  readonly error: string | null;
  /** The pass the runner itself recorded, or null when it recorded none. */
  readonly runnerPassed: boolean | null;
}

const byName = (a: string, b: string): number => a.localeCompare(b, 'en');

/** Whether a grader of this name is a judge, which the runner skips at the cost ceiling. */
function isJudge(name: string): boolean {
  return (
    assertionNumberOf(name) !== undefined ||
    name === EXPECTED_OUTCOME_GRADER ||
    name === COMBINED_ASSERTIONS_GRADER
  );
}

/** What is left of a failure once its place is known. */
type Reasons = Omit<RunFailure, 'caseName' | 'arm' | 'run'>;

/** The graders the runner scored for a run: every grader not marked unscored, a with-only one being unscored by default. */
function scoredGraders(run: RunnerRun): NonNullable<RunnerRun['graders']> {
  return (run.graders ?? []).filter((grader) => grader.scored ?? grader.withOnly !== true);
}

/** The error the runner recorded for a run, or null when it recorded none. */
function errorOf(run: RunnerRun): string | null {
  return run.error === undefined || run.error === '' ? null : run.error;
}

/** Why a run did not pass, or undefined when it passed by its graders and by the runner's record. */
function reasonsOf(run: RunnerRun): Reasons | undefined {
  const judged = run.skippedPaidGraders !== true;
  const scored = scoredGraders(run);
  const failed = scored
    .filter((grader) => grader.passed !== true)
    .map((grader) => grader.name)
    .filter((name) => judged || !isJudge(name));
  const error = errorOf(run);
  const runnerPassed = run.passed ?? null;
  const passes = judged && error === null && scored.length > 0 && failed.length === 0;
  if (passes && runnerPassed !== false) {
    return undefined;
  }
  return {
    assertions: failed
      .map(assertionNumberOf)
      .filter((number) => number !== undefined)
      .toSorted((a, b) => a - b),
    graders: failed.filter((name) => assertionNumberOf(name) === undefined).toSorted(byName),
    scored: scored.length,
    judged,
    error,
    runnerPassed,
  };
}

/** Every run that did not pass, in case, arm and run order. */
export function runFailures(result: RunnerResult): readonly RunFailure[] {
  return result.cases.flatMap((evalCase) =>
    typeSafeKeys(evalCase.arms)
      .toSorted(byName)
      .flatMap((arm) =>
        (evalCase.arms[arm] ?? []).flatMap((run, index) => {
          const reasons = reasonsOf(run);
          return reasons === undefined
            ? []
            : [{ caseName: evalCase.name, arm, run: index + 1, ...reasons }];
        }),
      ),
  );
}

/** A failed grader as a reader is told of it. */
function graderLabel(name: string): string {
  return name === COMBINED_ASSERTIONS_GRADER
    ? 'assertions (one combined grader, the assertion is not recorded)'
    : name;
}

/** The causes a failure names, in the order a reader is told them. */
function causesOf(failure: RunFailure): readonly string[] {
  const numbers = failure.assertions.join(', ');
  return [
    ...(failure.error === null ? [] : [`error: ${failure.error}`]),
    ...(failure.judged ? [] : ['judges not run (cost ceiling)']),
    ...(failure.assertions.length === 0
      ? []
      : [`${failure.assertions.length === 1 ? 'assertion' : 'assertions'} ${numbers}`]),
    ...failure.graders.map(graderLabel),
  ];
}

/** One line for a failed run: the case, the arm, the run, and what failed, each assertion by number. */
export function describeFailure(failure: RunFailure): string {
  const causes = causesOf(failure);
  const explained =
    causes.length > 0
      ? causes
      : [
          failure.scored === 0
            ? 'no scored grader'
            : 'the runner recorded a fail no scored grader explains',
        ];
  const disagreement = failure.runnerPassed === true ? ['the runner recorded a pass'] : [];
  return `${failure.caseName} ${failure.arm} run ${failure.run}: ${[...explained, ...disagreement].join('; ')}`;
}
