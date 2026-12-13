/**
 * Per-suite pipelines for `agent-tools mcp-conformance` (MCP-189): the two
 * operations' suite runners over the evidence phase. `suite-evidence.ts`
 * owns spawn → retain → operational-exit gate → parse; `report.ts`
 * aggregates these; `suite-outcome.ts` composes the outcomes.
 */
import { err, isErr, ok, type Result } from '@oaknational/result';

import { type McpConformanceIo, type McpConformanceRunInput } from './io-port.js';
import { gatherSuiteEvidence } from './suite-evidence.js';
import {
  buildSuiteOutcome,
  compareAndCompose,
  reportDataOf,
  type EvidenceFields,
} from './suite-outcome.js';
import { type Baseline } from './baseline-schema.js';
import { type McpjamReport } from './report-schema.js';
import { planRuns, runName } from './runner.js';
import { type ConformanceRun, type SuiteOutcome } from './types.js';

const SEED_HINT =
  'no verdict was attempted — run the same invocation with --seed to capture observation reports for authoring the missing baseline';

const ENTRY_ABORT =
  'not run: entry validation failed for another run of this verdict — fix the named baseline problem and rerun';

function resolveBaseline(
  input: McpConformanceRunInput,
  run: ConformanceRun,
): Result<Baseline, string> {
  const name = runName(run);
  const loadOutcome = input.baselines[name];
  if (loadOutcome === undefined) {
    return err(
      `no ${input.mode} baseline is available for the "${name}" run — a run without a baseline has no verdict semantics`,
    );
  }
  if (loadOutcome.kind === 'invalid') {
    return err(
      `the ${input.mode} baseline for the "${name}" run is unusable: ${loadOutcome.reason}`,
    );
  }
  return ok(loadOutcome.baseline);
}

/** One launched run under either operation; `onParsed` supplies the operation's parsed arm. */
function runLaunchedSuite(
  io: McpConformanceIo,
  input: McpConformanceRunInput,
  run: ConformanceRun,
  onParsed: (gathered: {
    readonly report: McpjamReport;
    readonly retentionReasons: readonly string[];
    readonly evidence: EvidenceFields;
  }) => SuiteOutcome,
): SuiteOutcome {
  const gathered = gatherSuiteEvidence(io, input, run);
  switch (gathered.kind) {
    case 'launch-failure':
      return buildSuiteOutcome({
        run,
        operation: input.operation,
        failureReasons: [gathered.reason],
        divergences: [],
      });
    // One arm for both ran-but-failed states: they compose identically —
    // the distinction lives in the SuiteEvidence kind and the reason text.
    case 'operational-exit':
    case 'unparseable':
      return buildSuiteOutcome({
        run,
        operation: input.operation,
        failureReasons: [gathered.reason, ...gathered.retentionReasons],
        divergences: [],
        ...gathered.evidence,
      });
    case 'parsed':
      return onParsed(gathered);
    default: {
      // Compile-time exhaustiveness over the evidence phase's terminal states.
      const exhaustive: never = gathered;
      return exhaustive;
    }
  }
}

/** A verdict run with its entry-validated baseline. */
export interface VerdictEntry {
  readonly run: ConformanceRun;
  readonly baseline: Baseline;
}

/**
 * Fail-fast entry validation for the verdict operation: every planned run's
 * usable baseline, or, when any run lacks one, the outcomes that end the
 * verdict before any request is made.
 */
export function resolveVerdictEntries(
  input: McpConformanceRunInput,
): Result<readonly VerdictEntry[], readonly SuiteOutcome[]> {
  const resolved = planRuns(input.suites).map((run) => ({
    run,
    baseline: resolveBaseline(input, run),
  }));
  const entries = resolved.flatMap(({ run, baseline }) =>
    isErr(baseline) ? [] : [{ run, baseline: baseline.value }],
  );
  if (entries.length === resolved.length) {
    return ok(entries);
  }
  return err(
    resolved.map(({ run, baseline }) =>
      buildSuiteOutcome({
        run,
        operation: 'verdict',
        failureReasons: isErr(baseline) ? [baseline.error, SEED_HINT] : [ENTRY_ABORT],
        divergences: [],
      }),
    ),
  );
}

/** The verdict operation over validated entries: run + compare, at the observed server version. */
export function runVerdictSuites(
  io: McpConformanceIo,
  input: McpConformanceRunInput,
  entries: readonly VerdictEntry[],
  serverVersion: string,
): readonly SuiteOutcome[] {
  return entries.map(({ run, baseline }) =>
    runLaunchedSuite(io, input, run, (gathered) =>
      compareAndCompose({
        run,
        baseline,
        report: gathered.report,
        retentionReasons: gathered.retentionReasons,
        evidence: gathered.evidence,
        serverVersion,
      }),
    ),
  );
}

/**
 * Every planned run, not run because the server version could not be read:
 * no vendor process starts.
 */
export function versionUnreadOutcomes(
  input: McpConformanceRunInput,
  reason: string,
): readonly SuiteOutcome[] {
  return planRuns(input.suites).map((run) =>
    buildSuiteOutcome({
      run,
      operation: input.operation,
      failureReasons: [
        `not run: the server version could not be read (${reason}); a baseline records the server version it is true of, so no run starts without one, and mcpjam was not started`,
      ],
      divergences: [],
    }),
  );
}

/**
 * An unattended plan that includes oauth runs with a pre-registered client,
 * so it needs `--oauth-client-id`. Without one, every planned run fails with
 * the flag named, before the version read and before any vendor process.
 */
export function missingOauthClientIdOutcomes(
  input: McpConformanceRunInput,
): readonly SuiteOutcome[] | undefined {
  const needsClientId = input.mode === 'unattended' && input.suites.includes('oauth');
  if (!needsClientId || (input.oauthClientId ?? '').trim() !== '') {
    return undefined;
  }
  return planRuns(input.suites).map((run) =>
    buildSuiteOutcome({
      run,
      operation: input.operation,
      failureReasons: [
        'not run: an unattended plan with the oauth suite uses a pre-registered OAuth client and needs --oauth-client-id <id>; no request was sent and mcpjam was not started',
      ],
      divergences: [],
    }),
  );
}

/** The seed operation: capture-only — a parsed, retained capture passes. */
export function runSeedSuites(
  io: McpConformanceIo,
  input: McpConformanceRunInput,
): readonly SuiteOutcome[] {
  return planRuns(input.suites).map((run) =>
    runLaunchedSuite(io, input, run, (gathered) =>
      buildSuiteOutcome({
        run,
        operation: 'seed',
        failureReasons: gathered.retentionReasons,
        divergences: [],
        reportData: reportDataOf(gathered.report),
        ...gathered.evidence,
      }),
    ),
  );
}
