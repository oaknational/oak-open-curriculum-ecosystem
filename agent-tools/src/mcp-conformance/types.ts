/**
 * MCP-189 — `agent-tools mcp-conformance` (MCPJam suite wrapper).
 *
 * Schema-first boundary for the wrapper: every shape that crosses an
 * external boundary — the MCPJam `--reporter json-summary` report
 * (`report-schema.ts`) and the committed baseline files
 * (`baseline-schema.ts`) — is a zod schema with its type as `z.infer`,
 * never a hand-declared twin. The wrapper's own OUTPUT shapes
 * (`Divergence`, `SuiteOutcome`, `ConformanceRunReport`) are deliberately
 * hand-declared interfaces: they are synthesized by this module and never
 * re-parsed from unknown input, so a schema would be ceremony.
 *
 * The baseline is the behaviour pin (the ticket's design): the `@mcpjam/cli`
 * dev dependency is kept at its latest release, and drift is caught loudly by
 * name — a novel or vanished check id, a new or vanished skip, a failure
 * whose shape moved — never absorbed silently.
 *
 * Vendor call shapes verified first-hand against the installed
 * `@mcpjam/cli` 7.2.0 (resolving `@mcpjam/sdk` 12.4.0) on 2026-12-13,
 * against a closed localhost port: a failing suite exits 1 while still
 * writing the full json-summary document to stdout (observed on the
 * protocol, oauth, and apps suites). The same shape was observed on 3.15.2
 * against the deployed alpha on 2026-07-26, where the
 * `--conformance-checks` OAuth negative probes were gated on a
 * fully-successful ATTENDED main flow and could not run headless against a
 * consent-requiring server. The vendor exits 0 for a passed run, 1 for a
 * failed one and 3 for an incomplete one, each with the full report on
 * stdout. The wrapper never reads an exit code as a verdict: verdicts come
 * from parse + baseline comparison only. Exit 3 is admitted only when the
 * parsed report states the outcome `incomplete`. Any other exit, and an
 * exit 3 without that report, is the tool itself failing (usage error,
 * crash) and fails the suite as an operational failure; the observed exit
 * code is retained as report data on every path.
 */
import { z } from 'zod';

import {
  type McpjamOutcome,
  type McpjamProfile,
  type McpjamReportAdvisory,
  type McpjamScore,
  type McpjamSkipReason,
} from './report-schema.js';
import { type ServerVersionDrift, type ServerVersionRead } from './server-version.js';

/** The suites the wrapper can drive. */
export const conformanceSuiteSchema = z.enum(['protocol', 'apps', 'oauth']);
export type ConformanceSuite = z.infer<typeof conformanceSuiteSchema>;

/**
 * The MCP specification's dated revisions a run can pin: the current one
 * (2026-07-28) and the one before it (2025-11-25), as the specification's
 * versioning page and the installed `@mcpjam/sdk` 12.4.0's
 * `MCP_PROTOCOL_VERSIONS` both give them (read 2026-12-13).
 */
export const mcpProtocolVersionSchema = z.enum(['2025-11-25', '2026-07-28']);
export type McpProtocolVersion = z.infer<typeof mcpProtocolVersionSchema>;

/**
 * One planned vendor run: a suite at a pinned protocol revision, or at the
 * vendor's default negotiation (`null`). The protocol and OAuth suites are
 * each planned once per revision they run at, so a run, not a suite, is what is spawned,
 * retained, baselined and verdicted.
 */
export interface ConformanceRun {
  readonly suite: ConformanceSuite;
  readonly protocolVersion: McpProtocolVersion | null;
}

/**
 * A run's name: the suite, with the pinned revision when there is one
 * (`protocol-2026-07-28`, `oauth-2026-07-28`, `apps`). It names the
 * retained raw report and keys the run's baseline.
 */
export type ConformanceRunName = ConformanceSuite | `${ConformanceSuite}-${McpProtocolVersion}`;

/** Run mode: unattended (headless, no credentials; protocol by default) or attended. */
export const conformanceModeSchema = z.enum(['unattended', 'attended']);
export type ConformanceMode = z.infer<typeof conformanceModeSchema>;

/**
 * The wrapper's two operations. `verdict` (default) compares each suite
 * against its committed baseline and validates every baseline UP FRONT —
 * a missing or unusable baseline fails in milliseconds with no network
 * contact. `seed` is capture-only: run live, retain raw reports verbatim,
 * the OAuth client id apart (the observation seed for authoring baselines), no comparison, pass iff
 * every capture succeeded.
 */
export type ConformanceOperation = 'verdict' | 'seed';

/**
 * Named divergence classes. Complete over the expected×observed status
 * matrix plus the set-membership and multiplicity drifts:
 *
 * - `unexpected-failure` — expected pass or skip, observed failed.
 * - `failure-shape-mismatch` — expected fail, observed fail, but the error
 *   text no longer contains the pinned `errorIncludes` fragment. A failure
 *   baselined with `errorUnpinned` (its text a third party's, the reason
 *   stated) pins no text, so it never reports this.
 * - `unexpected-pass` — expected fail, observed passed (a "healed" check is
 *   loud: e.g. the consent boundary suddenly passing headless would mean
 *   auto-consent appeared on the deployed surface).
 * - `new-skip` — expected pass or fail, observed skipped.
 * - `skip-reason-mismatch` — expected skip, observed skip, but the skip
 *   reason no longer contains the pinned `reasonIncludes` fragment (a
 *   broken-prerequisite skip masquerading as the baselined applicability
 *   skip).
 * - `vanished-skip` — expected skip, observed passed (the ticket's named
 *   drift: a skip silently becoming a pass is a baseline event, not a win).
 * - `missing-check` — in the baseline, absent from the run.
 * - `novel-check` — in the run, absent from the baseline (the
 *   version-drift tripwire that lets the dependency move safely).
 * - `duplicate-check` — one check id observed more than once in a run:
 *   ambiguous verdict input as the vendor moves, surfaced loudly and
 *   never resolved last-wins.
 * - `pending-mismatch` — the baseline and the run disagree on whether a
 *   check is pending (run but not scored by the vendor): its scoring status
 *   moved, which is a baseline event.
 *
 * `skip-reason-mismatch` covers the structured skip reason
 * (`not-applicable` / `could-not-run`) as well as the pinned text fragment.
 * A divergence on a check both sides mark pending is reported in the
 * suite's `pendingDivergences` and never fails the verdict: the vendor's
 * own rule is that a check arriving in the pool must not re-grade a server.
 * A pending mark on one side only is hard: a novel check the run marks
 * pending, a baseline check marked pending that is absent from the run, and
 * a `pending-mismatch` all fail the verdict.
 */
export interface CheckDivergence {
  readonly kind:
    | 'unexpected-failure'
    | 'failure-shape-mismatch'
    | 'unexpected-pass'
    | 'new-skip'
    | 'skip-reason-mismatch'
    | 'vanished-skip'
    | 'missing-check'
    | 'novel-check'
    | 'duplicate-check'
    | 'pending-mismatch';
  readonly checkId: string;
  readonly message: string;
}

/**
 * Report-level divergences:
 *
 * - `outcome-mismatch` — the vendor's run outcome differs from the
 *   baseline's `expected_outcome` (an unexpected `incomplete` fails here
 *   even when every check matches; an expected one stays green).
 * - `profile-mismatch` — the run's conformance profile (id, version or
 *   manifest digest) differs from the baseline's pin, or one appeared or
 *   vanished: scores across profiles are not the same measurement, so the
 *   baseline must be re-seeded deliberately.
 */
export interface ReportDivergence {
  readonly kind: 'outcome-mismatch' | 'profile-mismatch';
  readonly message: string;
}

export type Divergence = CheckDivergence | ReportDivergence;

/** One skipped check as the run reported it, carried into the output. */
export interface ObservedSkip {
  readonly checkId: string;
  readonly skipReason?: McpjamSkipReason;
  /** The vendor's prose reason (the case's `error` text). */
  readonly reason?: string;
  readonly pending?: true;
}

/**
 * The vendor's own report data for one parsed suite: carried into the
 * output for the reader, never a verdict input.
 */
export interface SuiteReportData {
  /** The vendor outcome, by the documented rule for reports without one. */
  readonly outcome: McpjamOutcome;
  readonly incompleteReason?: string;
  readonly score?: McpjamScore;
  readonly profile?: McpjamProfile;
  readonly advisories?: readonly McpjamReportAdvisory[];
  readonly skips: readonly ObservedSkip[];
}

/** Per-run outcome in the wrapper's own report. */
export interface SuiteOutcome {
  readonly suite: ConformanceSuite;
  /** The protocol revision the run pinned, or `null` for the vendor's default. */
  readonly protocolVersion: McpProtocolVersion | null;
  readonly verdict: 'pass' | 'fail';
  /**
   * Path of the retained raw mcpjam stdout: repo-root-relative when the
   * report dir was given (or defaulted) relative, verbatim when it was
   * given absolute. Absent when retention failed or never ran.
   */
  readonly rawReportPath?: string;
  /**
   * The child process exit code. It never feeds the verdict: 0 and 1, and
   * 3 with a report stating `incomplete`, pass to the parse; any other code
   * fails the suite as an operational failure (module header,
   * `operational-exit`). Retained as report data on every path.
   */
  readonly mcpjamExitCode?: number;
  /**
   * Bounded excerpt of mcpjam's stderr when the run still produced a usable
   * report — a vendor deprecation or configuration warning emitted by a run
   * that otherwise passes. Report data, never a verdict input: it exists so
   * a clean verdict cannot silently sit on top of an unread warning.
   */
  readonly mcpjamStderr?: string;
  /**
   * Why this suite failed outside baseline comparison — one entry per
   * applicable failure class, NEVER joined into prose (a child stream can
   * contain any separator, so a joined string is lossy on arrival):
   * baseline unavailable/invalid, entry-validation abort, mcpjam launch
   * failure (bounded diagnostics of both streams ride the reason on
   * signal/timeout death, where retention cannot run), raw-stdout parse
   * failure (with a bounded stderr diagnostic when the child wrote one),
   * and raw-report retention failure. Simultaneous problems all appear.
   * Empty when the suite reached its operation's success bar.
   */
  readonly failureReasons: readonly string[];
  readonly divergences: readonly Divergence[];
  /**
   * Drift on checks the baseline and the run both mark pending: reported,
   * never a verdict input. Empty when comparison did not run.
   */
  readonly pendingDivergences: readonly Divergence[];
  /** The vendor's report data, present whenever the suite's report parsed. */
  readonly reportData?: SuiteReportData;
  readonly baselineResidualMasking?: string;
  /** Present when a verdict run measured another server build than its baseline's. */
  readonly serverVersionDrift?: ServerVersionDrift;
}

/** The wrapper's aggregate report: `{ report, exitCode }` per house shape. */
export interface ConformanceRunReport {
  readonly schema_version: '1.0.0';
  readonly operation: ConformanceOperation;
  readonly target: string;
  readonly mode: ConformanceMode;
  /**
   * The server version the run measured, or why it could not be read. Absent
   * when the run stopped at baseline entry validation, before any request.
   */
  readonly serverVersion?: ServerVersionRead;
  readonly suites: readonly SuiteOutcome[];
  readonly verdict: 'pass' | 'fail';
}
