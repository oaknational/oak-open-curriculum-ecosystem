import { err, type Result } from '@oaknational/result';

import type { RunnerResult } from './evidence.js';

/**
 * The check that a suite ran only the cases it was asked for.
 *
 * @remarks
 * The plan reads the `--case` glob as the runner is documented to. This
 * check holds whatever the runner's matcher does: a result that names a case
 * outside the plan was produced under the wrong settings for that case, so
 * it is refused before any of it is retained as evidence and before the next
 * suite is paid for.
 *
 * @packageDocumentation
 */

/** The suite a result is checked against. */
interface AskedSuite {
  readonly suite: string;
  readonly cases: readonly string[];
  readonly pluginDir: string;
}

/** The runner's result as read, or the refusal when it names a case the suite was not asked for. */
export function plannedOnly<T extends { readonly parsed: RunnerResult }>(
  asked: AskedSuite,
  result: Result<T, Error>,
): Result<T, Error> {
  if (!result.ok) {
    return result;
  }
  const unplanned = result.value.parsed.cases
    .map((evalCase) => evalCase.name)
    .filter((name) => !asked.cases.includes(name));
  if (unplanned.length === 0) {
    return result;
  }
  return err(
    new Error(
      `the ${asked.suite} suite ran ${unplanned.join(', ')}, which it was not asked for (asked: ${asked.cases.join(', ')}); nothing of that run is retained. The plugin, with the runner's result, is kept at ${asked.pluginDir}`,
    ),
  );
}
