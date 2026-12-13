/**
 * Aggregation for `agent-tools mcp-conformance` (MCP-189). Two named
 * operations, dispatched by `McpConformanceRunInput.operation`:
 *
 * VERDICT (default): every suite's baseline is resolved UP FRONT — a
 * missing or unusable baseline fails the whole run in milliseconds with no
 * network contact (fail-fast entry validation; the failure names the
 * `--seed` path). With baselines validated, each suite runs through the
 * spawn seam, retains its raw stdout VERBATIM (the OAuth client id replaced by
 * a marker, `redact.ts`) before any parsing (a schema
 * rejection must never destroy the evidence), parses at the strict
 * boundary, and compares against its baseline.
 *
 * SEED (`--seed`): capture-only. Each suite runs and retains its raw
 * report — the observation seed for authoring baselines — with no
 * comparison; the operation passes iff every capture succeeded.
 *
 * Failure reasons are a LIST (never joined), so simultaneous problems all
 * surface. A failing, unlaunchable, or unparseable suite does not abort
 * the remaining suites, and the aggregate exit code is 0 iff every suite
 * verdict is `pass`. The per-suite pipelines live in `run-suite.ts`; the
 * IO ports in `io-port.ts`; outcome composition in `suite-outcome.ts`.
 */
import { isErr } from '@oaknational/result';

import { type McpConformanceIo, type McpConformanceRunInput } from './io-port.js';
import { redactingIo } from './redact.js';
import {
  missingOauthClientIdOutcomes,
  resolveVerdictEntries,
  runSeedSuites,
  runVerdictSuites,
  versionUnreadOutcomes,
} from './run-suite.js';
import { type ServerVersionRead } from './server-version.js';
import { type ConformanceRunReport, type SuiteOutcome } from './types.js';

/** The run's outcome: the aggregate report and its exit code. */
export interface McpConformanceResult {
  readonly report: ConformanceRunReport;
  readonly exitCode: 0 | 1;
}

/**
 * Run every requested suite under the input's operation and aggregate. An
 * unattended plan with oauth and no pre-registered client id fails first; a
 * verdict validates every baseline next; then the server version is read,
 * once; then the runs start. A step that fails ends the run with nothing
 * after it begun, so a broken baseline sends no request and an unread
 * version starts no vendor process.
 */
export async function runMcpConformance(
  vendorIo: McpConformanceIo,
  input: McpConformanceRunInput,
): Promise<McpConformanceResult> {
  // The one place the client id is redacted from vendor output.
  const io = redactingIo(vendorIo, input.oauthClientId);
  const clientIdMissing = missingOauthClientIdOutcomes(input);
  if (clientIdMissing !== undefined) {
    return aggregate(input, clientIdMissing);
  }
  const entries = input.operation === 'verdict' ? resolveVerdictEntries(input) : undefined;
  if (entries !== undefined && isErr(entries)) {
    return aggregate(input, entries.error);
  }
  const serverVersion = await io.readServerVersion(input.target);
  if (serverVersion.kind === 'unavailable') {
    return aggregate(input, versionUnreadOutcomes(input, serverVersion.reason), serverVersion);
  }
  const suites =
    entries === undefined
      ? runSeedSuites(io, input)
      : runVerdictSuites(io, input, entries.value, serverVersion.version);
  return aggregate(input, suites, serverVersion);
}

function aggregate(
  input: McpConformanceRunInput,
  suites: readonly SuiteOutcome[],
  serverVersion?: ServerVersionRead,
): McpConformanceResult {
  // `every` over an empty plan is vacuously true: a run that launched nothing
  // would report pass and exit 0. This is the same vacuous-success bar the
  // module already applies to zero-case reports and empty expectation sets.
  const verdict =
    suites.length > 0 && suites.every((outcome) => outcome.verdict === 'pass') ? 'pass' : 'fail';
  return {
    report: {
      schema_version: '1.0.0',
      operation: input.operation,
      target: input.target,
      mode: input.mode,
      ...(serverVersion === undefined ? {} : { serverVersion }),
      suites,
      verdict,
    },
    exitCode: verdict === 'pass' ? 0 : 1,
  };
}
