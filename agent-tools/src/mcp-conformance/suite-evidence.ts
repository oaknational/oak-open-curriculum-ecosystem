/**
 * The evidence phase for `agent-tools mcp-conformance` (MCP-189): spawn →
 * retain verbatim → operational-exit gate → parse. Baseline-independent;
 * `run-suite.ts` consumes the terminal states this module produces.
 *
 * Vocabulary: EVIDENCE means retained artefacts (the verbatim raw
 * reports); bounded stream excerpts riding failure reasons are
 * DIAGNOSTICS, not evidence. "Launch failure" includes signal/timeout
 * death (see `node-io.ts`) — retention cannot run on that path, so only
 * bounded diagnostics of both streams survive it.
 */
import { err, isErr, type Result } from '@oaknational/result';

import { parseWithSchema } from '../core/schema-parse.js';
import { boundedExcerpt } from './bounded-excerpt.js';
import {
  type McpConformanceIo,
  type McpConformanceRunInput,
  type RetentionOutcome,
} from './io-port.js';
import {
  composeSuiteArgs,
  findProtocolVersionMismatch,
  findTargetMismatch,
  runName,
  SUITE_REPORT_KIND,
  type McpjamSpawnResult,
} from './runner.js';
import { composeEvidence, type EvidenceFields } from './suite-outcome.js';
import { mcpjamReportSchema, type McpjamReport } from './report-schema.js';
import { type ConformanceRun } from './types.js';

/**
 * The evidence phase's terminal states: launch failed, exited outside the
 * vendor's verdict codes (or exited 3 without an incomplete report),
 * ran-but-unparseable, or parsed.
 */
export type SuiteEvidence =
  | { readonly kind: 'launch-failure'; readonly reason: string }
  | {
      readonly kind: 'operational-exit';
      readonly reason: string;
      readonly retentionReasons: readonly string[];
      readonly evidence: EvidenceFields;
    }
  | {
      readonly kind: 'unparseable';
      readonly reason: string;
      readonly retentionReasons: readonly string[];
      readonly evidence: EvidenceFields;
    }
  | {
      readonly kind: 'parsed';
      readonly report: McpjamReport;
      readonly retentionReasons: readonly string[];
      readonly evidence: EvidenceFields;
    };

function parseRawReport(
  run: ConformanceRun,
  stdout: string,
  requestedTarget: string,
): Result<McpjamReport, Error> {
  const name = runName(run);
  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(stdout);
  } catch (error) {
    // The syntax error is the operator-facing cause; the raw is already retained.
    return err(
      new Error(
        `mcpjam stdout for the "${name}" run was not JSON: ${
          error instanceof Error ? error.message : String(error)
        }`,
      ),
    );
  }
  const parsed = parseWithSchema({
    label: `mcpjam json-summary report ("${name}" run)`,
    schema: mcpjamReportSchema,
    value: parsedJson,
  });
  if (isErr(parsed)) {
    return parsed;
  }
  const mismatch = requestMismatch(run, parsed.value, requestedTarget);
  return mismatch === undefined ? parsed : err(new Error(mismatch));
}

/**
 * The checks a parsed report must pass to be judged as the requested run:
 * the subcommand that answered, the deployment it measured and the protocol
 * revision it ran at. Returns the first mismatch, or undefined.
 */
function requestMismatch(
  run: ConformanceRun,
  report: McpjamReport,
  requestedTarget: string,
): string | undefined {
  const name = runName(run);
  // Identity: a structurally valid report from a DIFFERENT subcommand would
  // otherwise be retained and verdicted under the requested suite's name.
  const expectedKind = SUITE_REPORT_KIND[run.suite];
  if (report.kind !== expectedKind) {
    return `mcpjam returned a "${report.kind}" report for the "${name}" run (expected "${expectedKind}") — the vendor dispatched a different subcommand; do not author a baseline from this capture`;
  }
  // Provenance, the identity check's sibling: a capture of a DIFFERENT
  // deployment would otherwise match the (target-agnostic) baseline and be
  // emitted under the requested target — false assurance about a live surface.
  const targetMismatch = findTargetMismatch(report, requestedTarget);
  if (targetMismatch !== undefined) {
    return `the "${name}" run: ${targetMismatch}`;
  }
  // The revision the run pinned keys its baseline, so a report of another
  // revision would be verdicted against the wrong pins.
  const revisionMismatch = findProtocolVersionMismatch(report, run.protocolVersion);
  return revisionMismatch === undefined ? undefined : `the "${name}" run: ${revisionMismatch}`;
}

/**
 * The vendor's exit codes (`@mcpjam/cli` 7.2.0, `conformanceExitCode`): 0
 * for a passed run, 1 for a failed one, and 3 for an incomplete one, each
 * with the full report on stdout. 0 and 1 are verdict-neutral and pass
 * straight to the parse; neither is ever read as a verdict.
 */
const VERDICT_NEUTRAL_EXIT_CODES: ReadonlySet<number> = new Set([0, 1]);

/**
 * The vendor's exit code for a run whose stated outcome is `incomplete`. It
 * is admitted only together with a parsed report stating that outcome; with
 * any other report it is the tool failing.
 */
const INCOMPLETE_EXIT_CODE = 3;

/**
 * Anything outside the vendor's exit codes (usage error, crash, missing
 * subcommand), and an exit 3 whose report does not state `incomplete`, is
 * the TOOL failing: treating it as verdict-neutral would let a broken
 * invocation read as a conformance run. Retention has already run by the
 * time this fires, so whatever the child wrote survives as evidence.
 * `detail` says why an exit 3 was not admitted.
 */
function operationalExit(
  name: string,
  exitCode: number | undefined,
  stderr: string,
  retentionReasons: readonly string[],
  evidence: EvidenceFields,
  detail = '',
): SuiteEvidence {
  return {
    kind: 'operational-exit',
    reason:
      `mcpjam exited operationally (exit ${exitCode === undefined ? 'unknown' : String(exitCode)}) ` +
      `for the "${name}" run — outside the vendor's verdict codes (0, 1, and 3 with an ` +
      `incomplete report), so this is a tool failure, not a conformance verdict` +
      `${detail}${boundedExcerpt('mcpjam stderr', stderr)}`,
    retentionReasons,
    evidence,
  };
}

/**
 * Why an exit 3 is not the vendor's incomplete run: the report did not
 * parse, or it states another outcome or none. Undefined when it is one.
 */
function incompleteExitRefusal(parsed: Result<McpjamReport, Error>): string | undefined {
  if (isErr(parsed)) {
    return `: the report did not parse: ${parsed.error.message}`;
  }
  const stated = parsed.value.outcome;
  if (stated === 'incomplete') {
    return undefined;
  }
  return stated === undefined
    ? ': the report states no outcome'
    : `: the report's outcome is "${stated}"`;
}

/** Spawn, retain verbatim, gate on exit code, parse — baseline-independent. */
export function gatherSuiteEvidence(
  io: McpConformanceIo,
  input: McpConformanceRunInput,
  run: ConformanceRun,
): SuiteEvidence {
  const name = runName(run);
  const spawn = io.runMcpjam(
    composeSuiteArgs({
      run,
      mode: input.mode,
      target: input.target,
      ...(input.credentialsFile === undefined ? {} : { credentialsFile: input.credentialsFile }),
    }),
  );
  if (isErr(spawn)) {
    return {
      kind: 'launch-failure',
      reason: `mcpjam could not be launched for the "${name}" run: ${spawn.error.message}`,
    };
  }
  const retention = io.retainRawReport(name, spawn.value.stdout);
  return judgeRetainedRun(run, input.target, spawn.value, retention);
}

/**
 * How the vendor's exit code is taken: verdict-neutral (0, 1), the exit of
 * an incomplete run (3, admitted only with a report stating `incomplete`),
 * or the tool failing.
 */
function exitKind(exitCode: number | undefined): 'verdict-neutral' | 'incomplete' | 'operational' {
  if (exitCode === undefined) {
    return 'operational';
  }
  if (VERDICT_NEUTRAL_EXIT_CODES.has(exitCode)) {
    return 'verdict-neutral';
  }
  return exitCode === INCOMPLETE_EXIT_CODE ? 'incomplete' : 'operational';
}

/** Gate a retained run on its exit code, then parse it. */
function judgeRetainedRun(
  run: ConformanceRun,
  requestedTarget: string,
  spawned: McpjamSpawnResult,
  retention: RetentionOutcome,
): SuiteEvidence {
  const name = runName(run);
  const retentionReasons = retention.ok ? [] : [`raw-report retention failed: ${retention.error}`];
  const evidence = composeEvidence(retention, spawned);
  const { exitCode, stderr } = spawned;
  const kind = exitKind(exitCode);
  if (kind === 'operational') {
    return operationalExit(name, exitCode, stderr, retentionReasons, evidence);
  }
  const parsed = parseRawReport(run, spawned.stdout, requestedTarget);
  const refusal = kind === 'incomplete' ? incompleteExitRefusal(parsed) : undefined;
  if (refusal !== undefined) {
    return operationalExit(name, exitCode, stderr, retentionReasons, evidence, refusal);
  }
  if (isErr(parsed)) {
    const retainedNote = retention.ok ? ` — raw output retained at ${retention.reportedPath}` : '';
    return {
      kind: 'unparseable',
      reason: `${parsed.error.message}${retainedNote}${boundedExcerpt('mcpjam stderr', stderr)}`,
      retentionReasons,
      evidence,
    };
  }
  return { kind: 'parsed', report: parsed.value, retentionReasons, evidence };
}
