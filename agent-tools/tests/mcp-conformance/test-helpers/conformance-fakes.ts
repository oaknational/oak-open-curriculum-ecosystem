/**
 * The fake IO and the fixture-backed inputs the conformance orchestration
 * tests share. Behaviour is data: object literals keyed by run name, spread
 * over defaults, and every seam method is a single lookup expression.
 * Lives in `test-helpers/` because it loads the committed fixtures.
 */
import { err, isOk, ok, type Result } from '@oaknational/result';

import {
  type BaselineLoadOutcome,
  type McpConformanceIo,
  type McpjamSpawnResult,
  type RetentionOutcome,
} from '../../../src/mcp-conformance/io-port.js';
import { composeSuiteArgs, planRuns, runName } from '../../../src/mcp-conformance/runner.js';
import { type Baseline } from '../../../src/mcp-conformance/baseline-schema.js';
import { type ServerVersionRead } from '../../../src/mcp-conformance/server-version.js';
import {
  type ConformanceRunName,
  type ConformanceSuite,
  type SuiteOutcome,
} from '../../../src/mcp-conformance/types.js';
import { loadBaseline, loadFixtureRaw } from './fixture-loader.js';

export const LATEST_RAW = loadFixtureRaw('protocol-2026-07-28-closed-port-7.2.0-2026-12-13.json');
export const PROTOCOL_RAW = loadFixtureRaw('protocol-2025-11-25-closed-port-7.2.0-2026-12-13.json');
/**
 * The OAuth report the fake answers the unattended oauth argv with is a
 * capture of a DCR run: no closed-port capture of a pre-registered run
 * exists. Its four checks the test baselines pin are the server's own and
 * are the same under either strategy.
 */
export const OAUTH_RAW = loadFixtureRaw('oauth-dcr-headless-closed-port-7.2.0-2026-12-13.json');

/**
 * The OAuth report for the run at 2026-07-28 is DERIVED, not captured: it is
 * the 2025-11-25 closed-port capture with its revision fields (the score's
 * `protocolVersion` and the group title) changed to 2026-07-28, and nothing
 * else. No vendor run was made to produce it.
 */
export const OAUTH_LATEST_RAW = OAUTH_RAW.replaceAll('2025-11-25', '2026-07-28');

/**
 * The pre-registered public OAuth client the unattended oauth runs use. A test
 * value: the real id comes from the operator, never from a committed file.
 */
export const OAUTH_CLIENT_ID = 'test-preregistered-client';

/**
 * A headless plan with the oauth suite asked for (`--suite protocol` and
 * `--suite oauth`): the four runs the fake answers. The default unattended
 * plan is the protocol suite alone.
 */
export const PROTOCOL_AND_OAUTH: readonly ConformanceSuite[] = ['protocol', 'oauth'];

/** The four headless runs, by name. */
export const LATEST = 'protocol-2026-07-28' satisfies ConformanceRunName;
export const PROTOCOL = 'protocol-2025-11-25' satisfies ConformanceRunName;
export const OAUTH_LATEST = 'oauth-2026-07-28' satisfies ConformanceRunName;
export const OAUTH = 'oauth-2025-11-25' satisfies ConformanceRunName;

function loaded(baseline: Baseline): BaselineLoadOutcome {
  return { kind: 'loaded', baseline };
}

/** The server version the test baselines were seeded against. */
const SEEDED_SERVER_VERSION: ServerVersionRead = { kind: 'read', version: '0.0.0-test' };

export const UNATTENDED_BASELINES = {
  [LATEST]: loaded(loadBaseline('protocol-2026-07-28-unattended.json')),
  [PROTOCOL]: loaded(loadBaseline('protocol-2025-11-25-unattended.json')),
  [OAUTH_LATEST]: loaded(loadBaseline('oauth-preregistered-2026-07-28-unattended.json')),
  [OAUTH]: loaded(loadBaseline('oauth-preregistered-2025-11-25-unattended.json')),
};

/**
 * The fixtures are real captures of the installed mcpjam against a closed
 * localhost port, and the parse boundary verifies the report's
 * `groups[].target` against the REQUESTED target. The tests therefore request
 * the endpoint the fixtures were captured from — any other target here would
 * make every fixture-based case a provenance mismatch, which is exactly the
 * check working.
 */
export const TARGET = 'http://127.0.0.1:9/mcp';

const DEFAULT_RUN_RESULTS: Readonly<Record<string, Result<McpjamSpawnResult, Error>>> = {
  [LATEST]: ok({ exitCode: 1, stdout: LATEST_RAW, stderr: '' }),
  [PROTOCOL]: ok({ exitCode: 1, stdout: PROTOCOL_RAW, stderr: '' }),
  [OAUTH_LATEST]: ok({ exitCode: 1, stdout: OAUTH_LATEST_RAW, stderr: '' }),
  [OAUTH]: ok({ exitCode: 1, stdout: OAUTH_RAW, stderr: '' }),
};

const DEFAULT_RETENTION: Readonly<Record<string, RetentionOutcome>> = {
  [LATEST]: { ok: true, reportedPath: `tmp/mcp-conformance/test/${LATEST}.json` },
  [PROTOCOL]: { ok: true, reportedPath: `tmp/mcp-conformance/test/${PROTOCOL}.json` },
  [OAUTH_LATEST]: { ok: true, reportedPath: `tmp/mcp-conformance/test/${OAUTH_LATEST}.json` },
  [OAUTH]: { ok: true, reportedPath: `tmp/mcp-conformance/test/${OAUTH}.json` },
};

/**
 * The unattended argv of every run the product can plan, at each target the
 * tests request, mapped to the run's name: the fake answers an argv only when
 * it is exactly the one the product composes for that run, so a run spawned
 * with another argv gets no canned result and fails.
 */
const RUN_BY_ARGV: ReadonlyMap<string, string> = new Map(
  [TARGET, `${TARGET}/`].flatMap((target) =>
    planRuns(['protocol', 'apps', 'oauth']).flatMap((run): [string, string][] => {
      const args = composeSuiteArgs({
        run,
        mode: 'unattended',
        target,
        oauthClientId: OAUTH_CLIENT_ID,
      });
      return isOk(args) ? [[args.value.join(' '), runName(run)]] : [];
    }),
  ),
);

/** The outcome of one named run. */
export function outcomeOf(
  report: { readonly suites: readonly SuiteOutcome[] },
  name: string,
): SuiteOutcome | undefined {
  return report.suites.find((outcome) => runName(outcome) === name);
}

/**
 * Fake IO in the sibling's branch-free shape: behaviour is data — object
 * literals keyed by run name, spread over defaults — and every seam method is
 * a single lookup expression. Retained content is recorded for the
 * verbatim-retention assertions.
 */
export function fakeIo(overrides?: {
  readonly runResults?: Readonly<Record<string, Result<McpjamSpawnResult, Error>>>;
  readonly retention?: Readonly<Record<string, RetentionOutcome>>;
  readonly serverVersion?: ServerVersionRead;
}): McpConformanceIo & {
  readonly retained: Map<string, string>;
  readonly versionReads: string[];
  readonly spawned: string[];
} {
  const retained = new Map<string, string>();
  const versionReads: string[] = [];
  const spawned: string[] = [];
  const serverVersion = overrides?.serverVersion ?? SEEDED_SERVER_VERSION;
  const runResults = { ...DEFAULT_RUN_RESULTS, ...overrides?.runResults };
  const retention = { ...DEFAULT_RETENTION, ...overrides?.retention };
  return {
    retained,
    versionReads,
    spawned,
    readServerVersion: (target) => {
      versionReads.push(target);
      return Promise.resolve(serverVersion);
    },
    runMcpjam: (args) => {
      spawned.push(args.join(' '));
      return (
        runResults[RUN_BY_ARGV.get(args.join(' ')) ?? ''] ??
        err(new Error(`no canned result for argv "${args.join(' ')}"`))
      );
    },
    retainRawReport: (name, content) => {
      retained.set(name, content);
      return retention[name] ?? { ok: false, error: `no canned retention for "${name}"` };
    },
  };
}

/** Flatten an outcome's failure reasons for fragment assertions. */
export function reasonsOf(outcome: SuiteOutcome | undefined): string {
  return (outcome?.failureReasons ?? []).join('\n');
}
