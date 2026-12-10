import { err, ok, type Result } from '@oaknational/result';

import type { SuiteSelection } from './args.js';
import type { LoadedSuite } from './plugin.js';
import { projectedCaseNames, scaffoldedCaseNames } from './project.js';
import type { SuiteName } from './suite.js';

/**
 * Which suites a run invokes and which cases each is asked for.
 *
 * @remarks
 * A `--case` glob narrows within each suite; a suite it leaves empty is not
 * invoked; a selection that reaches nothing is a refusal, never a silent
 * success. The runner is given the glob as written, once per suite, so a glob
 * that matches both kinds of case is refused: each run would otherwise reach
 * the other kind under the wrong ablation and without its scaffold.
 *
 * @packageDocumentation
 */

/** One suite to invoke and the cases it is asked for. */
export interface PlannedSuite {
  readonly suite: SuiteName;
  readonly cases: readonly string[];
  /** Whether any of those cases declares workspace files, so the runner must run their scaffold scripts. */
  readonly scaffold: boolean;
}

/** What planning needs. */
export interface PlanInput {
  readonly skill: string;
  readonly suite: SuiteSelection;
  readonly caseGlob: string | undefined;
}

/** The regex for one character of the runner's case glob: `*` any run of characters, `?` one, anything else itself. */
function globCharToRegex(char: string): string {
  if (char === '*') {
    return '.*';
  }
  if (char === '?') {
    return '.';
  }
  return char.replaceAll(/[.+^${}()|[\]\\]/gu, String.raw`\$&`);
}

/** The runner's case glob: `*` any run of characters, `?` one; nothing else is special. */
function matchesGlob(name: string, glob: string): boolean {
  const pattern = [...glob].map(globCharToRegex).join('');
  return new RegExp(`^${pattern}$`, 'u').test(name);
}

/** The prefix of the projected names each suite owns. */
const KIND_PREFIX: Readonly<Record<SuiteName, string>> = { cases: 'case-', triggers: 'trigger-' };

/** The names the glob reaches, all of them without one; the refusal when a glob reaches both kinds of case. */
function matchedNames(
  names: readonly string[],
  glob: string | undefined,
): Result<readonly string[], Error> {
  if (glob === undefined) {
    return ok(names);
  }
  const matched = names.filter((name) => matchesGlob(name, glob));
  const aCase = matched.find((name) => name.startsWith(KIND_PREFIX.cases));
  const aTrigger = matched.find((name) => name.startsWith(KIND_PREFIX.triggers));
  if (aCase !== undefined && aTrigger !== undefined) {
    return err(
      new Error(
        `--case '${glob}' matches both ${aCase} and ${aTrigger}; the runner is given one glob per run, so each run would reach the other kind of case under the wrong settings. Narrow it to 'case-*' or 'trigger-*' names`,
      ),
    );
  }
  return ok(matched);
}

/** The suites to invoke and the cases each is asked for, or the refusal when nothing would run. */
export function planSuites(
  input: PlanInput,
  loaded: LoadedSuite,
): Result<readonly PlannedSuite[], Error> {
  if (input.suite === 'triggers' && loaded.projection.triggers.length === 0) {
    return err(
      new Error(`${input.skill} declares no trigger examples; --suite triggers has nothing to run`),
    );
  }
  const wanted: readonly SuiteName[] =
    input.suite === 'all' ? ['cases', 'triggers'] : [input.suite];
  const matched = matchedNames(projectedCaseNames(loaded.projection), input.caseGlob);
  if (!matched.ok) {
    return matched;
  }
  const scaffolded = new Set(scaffoldedCaseNames(loaded.projection));
  const planned = wanted
    .map((suite) => {
      const cases = matched.value.filter((name) => name.startsWith(KIND_PREFIX[suite]));
      return { suite, cases, scaffold: cases.some((name) => scaffolded.has(name)) };
    })
    .filter((plan) => plan.cases.length > 0);
  if (planned.length > 0) {
    return ok(planned);
  }
  const glob = input.caseGlob ?? '';
  const [other] = matched.value;
  return err(
    new Error(
      other === undefined
        ? `no case of ${input.skill} matches --case '${glob}'`
        : `--case '${glob}' matches only ${other} and its kind, which --suite ${input.suite} does not run; choose the suite that holds it`,
    ),
  );
}
