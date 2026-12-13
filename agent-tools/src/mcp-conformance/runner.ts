/**
 * MCPJam invocation surface for `mcp-conformance` (MCP-189): the spawn seam
 * type and the pure per-suite argv composition.
 *
 * The child is always the lockfile-installed `@mcpjam/cli` bin run under the
 * current Node executable — never `npx`, never a PATH lookup — so every run
 * is reproducible from the lockfile (works for any user, any machine).
 *
 * Exit-code contract (vendor shape verified first-hand 2026-07-26 on 3.15.2,
 * and on 7.2.0 on 2026-12-13 against a closed localhost port for the
 * protocol, oauth and apps suites, and in the 7.2.0 code): a failing suite
 * exits 1 and an incomplete one exits 3, each writing the full json-summary
 * document to stdout, so a non-zero child exit is DATA, not an error. The seam returns
 * `err` only when the child could not be launched or died without producing
 * a result (spawn error, signal, timeout); the wrapper's own verdict derives
 * solely from parse + baseline comparison.
 */
import { type Result } from '@oaknational/result';

import {
  type ConformanceMode,
  type ConformanceRun,
  type ConformanceRunName,
  type ConformanceSuite,
  type McpProtocolVersion,
} from './types.js';

/** What a completed child run yields, whatever its exit code. */
export interface McpjamSpawnResult {
  readonly exitCode: number | undefined;
  readonly stdout: string;
  readonly stderr: string;
}

/**
 * The spawn seam: run the lockfile-installed mcpjam bin with `args`.
 * `err` means launch failure (ENOENT, signal, timeout) — never a failing
 * suite, which completes with `exitCode: 1` and full stdout.
 */
export type McpjamRunner = (args: readonly string[]) => Result<McpjamSpawnResult, Error>;

/** The suites the unattended (headless, credential-free) plan runs. */
export const UNATTENDED_SUITES: readonly ConformanceSuite[] = ['protocol', 'oauth'];

/**
 * The protocol revisions each suite runs at, one run per revision.
 *
 * - The protocol and OAuth suites each run at the specification's current
 *   revision and the one before it, so drift in either is caught by name.
 *   The MCP server's own part of the OAuth flow is the 401 challenge and the
 *   protected-resource metadata; the authorisation-server metadata, client
 *   registration and sign-in belong to the identity provider. Unattended
 *   OAuth runs use a pre-registered public client and register nothing.
 * - Apps runs at the vendor's default negotiation, as it always has.
 */
const SUITE_PROTOCOL_VERSIONS: Readonly<
  Record<ConformanceSuite, readonly (McpProtocolVersion | null)[]>
> = {
  protocol: ['2026-07-28', '2025-11-25'],
  apps: [null],
  oauth: ['2026-07-28', '2025-11-25'],
};

/** The runs a suite plan makes, in plan order, one per suite and revision. */
export function planRuns(suites: readonly ConformanceSuite[]): readonly ConformanceRun[] {
  return suites.flatMap((suite) =>
    SUITE_PROTOCOL_VERSIONS[suite].map((protocolVersion) => ({ suite, protocolVersion })),
  );
}

/** A run's name: the suite, with its pinned revision when it has one. */
export function runName(run: ConformanceRun): ConformanceRunName {
  return run.protocolVersion === null ? run.suite : `${run.suite}-${run.protocolVersion}`;
}

/**
 * The `kind` each suite's json-summary report declares, observed first-hand
 * from MCPJam 3.15.2 captures against the deployed surface and again from
 * 7.2.0 captures against a closed localhost port (2026-12-13).
 *
 * Lives beside `composeSuiteArgs` because both express the same concern: how
 * a requested suite maps onto a vendor subcommand and what that subcommand is
 * expected to answer with. A mismatch means the vendor dispatched elsewhere —
 * an in-range CLI update re-pointing a subcommand is the realistic path.
 * Unchecked, a `--seed` capture of the wrong suite is retained under the
 * requested suite's name and becomes the baseline an operator authors from.
 */
export const SUITE_REPORT_KIND: Readonly<Record<ConformanceSuite, string>> = {
  protocol: 'protocol-conformance',
  apps: 'apps-conformance',
  oauth: 'oauth-conformance',
};

/**
 * Report-vs-REQUEST target identity — the sibling of {@link SUITE_REPORT_KIND},
 * living here for the same reason: what the dispatched subcommand is expected
 * to answer with.
 *
 * Baselines stay target-agnostic. This compares the report against what the
 * CALLER asked for, never against the baseline, so one baseline still verdicts
 * alpha and production alike.
 *
 * Every group names its target (the report schema requires it, as the vendor
 * types it). A value naming a different endpoint is the loud case — baseline
 * comparison would otherwise pass and the aggregate would label another
 * deployment's result with the requested target. That is false assurance
 * about a live surface, the worst answer this tool can give.
 */
export function findTargetMismatch(
  report: { readonly groups: readonly { readonly target: string }[] },
  requestedTarget: string,
): string | undefined {
  const wanted = canonicalTarget(requestedTarget);
  const mismatched = report.groups
    .map((group) => group.target)
    .find((target) => canonicalTarget(target) !== wanted);
  if (mismatched === undefined) {
    return undefined;
  }
  return `mcpjam reported target ${JSON.stringify(mismatched)} but the run requested ${JSON.stringify(requestedTarget)} — this capture is of a different deployment; do not verdict it or author a baseline from it`;
}

/**
 * Report-vs-REQUEST protocol revision, the sibling of
 * {@link findTargetMismatch}. A run that pins a revision must get a report of
 * that revision: mcpjam 7.2.0 states it in `score.protocolVersion` and, on a
 * suite with a profile, in `profile.protocolVersion` (observed on the
 * closed-port captures of 2026-12-13). A pinned run whose report states no
 * revision, or another one, would be verdicted against the wrong baseline, so
 * it is refused. A run at the vendor's default pins nothing to compare.
 */
export function findProtocolVersionMismatch(
  report: {
    readonly score?: { readonly protocolVersion?: string };
    readonly profile?: { readonly protocolVersion?: string };
  },
  requested: McpProtocolVersion | null,
): string | undefined {
  if (requested === null) {
    return undefined;
  }
  const stated = [report.score?.protocolVersion, report.profile?.protocolVersion].filter(
    (version) => version !== undefined,
  );
  if (stated.length === 0) {
    return `the run pinned MCP protocol ${requested} but mcpjam's report states no protocol revision — do not verdict it or author a baseline from it`;
  }
  const other = stated.find((version) => version !== requested);
  if (other === undefined) {
    return undefined;
  }
  return `mcpjam reported MCP protocol ${JSON.stringify(other)} but the run pinned ${requested} — this capture is of a different revision; do not verdict it or author a baseline from it`;
}

/**
 * URL-normalised comparison: scheme/host case and a trailing slash are not
 * differences. An unparseable value falls back to a trimmed literal compare
 * rather than throwing — a malformed target must surface as a mismatch, never
 * as a crash inside the parse boundary.
 */
function canonicalTarget(value: string): string {
  const parsed = URL.parse(value);
  return parsed === null ? value.trim() : parsed.href.replace(/\/$/u, '');
}

/** Inputs to one run's argv composition. */
export interface SuiteArgsInput {
  readonly run: ConformanceRun;
  readonly mode: ConformanceMode;
  readonly target: string;
  readonly credentialsFile?: string;
  /** The pre-registered public OAuth client an unattended oauth run uses. */
  readonly oauthClientId?: string;
}

/** Each mode's OAuth registration: unattended runs register nothing. */
export const OAUTH_REGISTRATION: Readonly<Record<ConformanceMode, 'preregistered' | 'dcr'>> = {
  unattended: 'preregistered',
  attended: 'dcr',
};

const SUITE_ARG_BUILDERS: Readonly<
  Record<ConformanceSuite, (input: SuiteArgsInput) => readonly string[]>
> = {
  protocol: (input) => [
    'protocol',
    'conformance',
    '--url',
    input.target,
    ...protocolVersionArgs(input.run),
    ...credentialArgs(input),
    '--reporter',
    'json-summary',
  ],
  apps: (input) => [
    'apps',
    'conformance',
    '--url',
    input.target,
    ...protocolVersionArgs(input.run),
    ...credentialArgs(input),
    '--reporter',
    'json-summary',
  ],
  oauth: (input) => [
    'oauth',
    'conformance',
    '--url',
    input.target,
    ...protocolVersionArgs(input.run),
    ...registrationArgs(input),
    '--auth-mode',
    input.mode === 'unattended' ? 'headless' : 'interactive',
    '--reporter',
    'json-summary',
  ],
};

function protocolVersionArgs(run: ConformanceRun): readonly string[] {
  return run.protocolVersion === null ? [] : ['--protocol-version', run.protocolVersion];
}

/** The registration strategy and, for a pre-registered run, the client id. */
function registrationArgs(input: SuiteArgsInput): readonly string[] {
  const strategy = OAUTH_REGISTRATION[input.mode];
  const clientIdArgs =
    strategy === 'preregistered' && input.oauthClientId !== undefined
      ? ['--client-id', input.oauthClientId]
      : [];
  return ['--registration', strategy, ...clientIdArgs];
}

function credentialArgs(input: SuiteArgsInput): readonly string[] {
  return input.credentialsFile === undefined ? [] : ['--credentials-file', input.credentialsFile];
}

/**
 * Compose the mcpjam argv for one run. A pinned revision is passed as
 * `--protocol-version`; the vendor requires one for oauth. Unattended oauth
 * runs headless with a pre-registered client, attended oauth interactive
 * with DCR. Neither passes `--conformance-checks`: in `@mcpjam/cli` 7.2.0
 * the OAuth negative checks always run and the flag is ignored.
 */
export function composeSuiteArgs(input: SuiteArgsInput): readonly string[] {
  return SUITE_ARG_BUILDERS[input.run.suite](input);
}
