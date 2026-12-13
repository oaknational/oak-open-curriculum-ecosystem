import { err, ok, type Result } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import {
  type BaselineLoadOutcome,
  type McpConformanceIo,
  type RetentionOutcome,
} from '../../src/mcp-conformance/io-port.js';
import { runMcpConformance } from '../../src/mcp-conformance/report.js';
import {
  composeSuiteArgs,
  planRuns,
  runName,
  UNATTENDED_SUITES,
  type McpjamSpawnResult,
} from '../../src/mcp-conformance/runner.js';
import { type Baseline } from '../../src/mcp-conformance/baseline-schema.js';
import { type ConformanceRunName, type SuiteOutcome } from '../../src/mcp-conformance/types.js';
import {
  loadBaseline,
  loadFixtureRaw,
  parseReport,
  rawWithSchemaVersion,
} from './test-helpers/fixture-loader.js';
import { requireDefined } from './test-helpers/guards.js';

const LATEST_RAW = loadFixtureRaw('protocol-2026-07-28-closed-port-7.2.0-2026-12-13.json');
const PROTOCOL_RAW = loadFixtureRaw('protocol-2025-11-25-closed-port-7.2.0-2026-12-13.json');
const OAUTH_RAW = loadFixtureRaw('oauth-dcr-headless-closed-port-7.2.0-2026-12-13.json');

/** The unattended plan's three runs, by name. */
const LATEST: ConformanceRunName = 'protocol-2026-07-28';
const PROTOCOL: ConformanceRunName = 'protocol-2025-11-25';
const OAUTH: ConformanceRunName = 'oauth-2025-11-25';

function loaded(baseline: Baseline): BaselineLoadOutcome {
  return { kind: 'loaded', baseline };
}

const UNATTENDED_BASELINES = {
  [LATEST]: loaded(loadBaseline('protocol-2026-07-28-unattended.json')),
  [PROTOCOL]: loaded(loadBaseline('protocol-2025-11-25-unattended.json')),
  [OAUTH]: loaded(loadBaseline('oauth-dcr-2025-11-25-unattended.json')),
};

/**
 * The fixtures are real captures of the installed mcpjam against a closed
 * localhost port, and the parse boundary verifies the report's
 * `groups[].target` against the REQUESTED target. The tests therefore request
 * the endpoint the fixtures were captured from — any other target here would
 * make every fixture-based case a provenance mismatch, which is exactly the
 * check working.
 */
const TARGET = 'http://127.0.0.1:9/mcp';

const DEFAULT_RUN_RESULTS: Readonly<Record<string, Result<McpjamSpawnResult, Error>>> = {
  [LATEST]: ok({ exitCode: 1, stdout: LATEST_RAW, stderr: '' }),
  [PROTOCOL]: ok({ exitCode: 1, stdout: PROTOCOL_RAW, stderr: '' }),
  [OAUTH]: ok({ exitCode: 1, stdout: OAUTH_RAW, stderr: '' }),
};

const DEFAULT_RETENTION: Readonly<Record<string, RetentionOutcome>> = {
  [LATEST]: { ok: true, reportedPath: `tmp/mcp-conformance/test/${LATEST}.json` },
  [PROTOCOL]: { ok: true, reportedPath: `tmp/mcp-conformance/test/${PROTOCOL}.json` },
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
    planRuns(['protocol', 'apps', 'oauth']).map((run) => [
      composeSuiteArgs({ run, mode: 'unattended', target }).join(' '),
      runName(run),
    ]),
  ),
);

/** The outcome of one named run. */
function outcomeOf(report: { readonly suites: readonly SuiteOutcome[] }, name: string) {
  return report.suites.find((outcome) => runName(outcome) === name);
}

/**
 * Fake IO in the sibling's branch-free shape: behaviour is data — object
 * literals keyed by run name, spread over defaults — and every seam method is
 * a single lookup expression. Retained content is recorded for the
 * verbatim-retention assertions.
 */
function fakeIo(overrides?: {
  readonly runResults?: Readonly<Record<string, Result<McpjamSpawnResult, Error>>>;
  readonly retention?: Readonly<Record<string, RetentionOutcome>>;
}): McpConformanceIo & { readonly retained: Map<string, string> } {
  const retained = new Map<string, string>();
  const runResults = { ...DEFAULT_RUN_RESULTS, ...overrides?.runResults };
  const retention = { ...DEFAULT_RETENTION, ...overrides?.retention };
  return {
    retained,
    runMcpjam: (args) =>
      runResults[RUN_BY_ARGV.get(args.join(' ')) ?? ''] ??
      err(new Error(`no canned result for argv "${args.join(' ')}"`)),
    retainRawReport: (name, content) => {
      retained.set(name, content);
      return retention[name] ?? { ok: false, error: `no canned retention for "${name}"` };
    },
  };
}

/** Flatten an outcome's failure reasons for fragment assertions. */
function reasonsOf(outcome: SuiteOutcome | undefined): string {
  return (outcome?.failureReasons ?? []).join('\n');
}

describe('runMcpConformance — verdict operation', () => {
  const verdictInput = {
    target: TARGET,
    operation: 'verdict' as const,
    mode: 'unattended' as const,
    suites: UNATTENDED_SUITES,
    baselines: UNATTENDED_BASELINES,
  };

  it('the unattended plan against the closed-port captures verdicts pass with exit 0', () => {
    const { report, exitCode } = runMcpConformance(fakeIo(), verdictInput);
    expect(report.operation).toBe('verdict');
    expect(report.verdict).toBe('pass');
    expect(exitCode).toBe(0);
    expect(report.suites.map((s) => [s.suite, s.protocolVersion, s.verdict])).toEqual([
      ['protocol', '2026-07-28', 'pass'],
      ['protocol', '2025-11-25', 'pass'],
      ['oauth', '2025-11-25', 'pass'],
    ]);
    expect(report.suites.every((s) => s.failureReasons.length === 0)).toBe(true);
    // The oauth baseline's named residual masking window rides the outcome.
    expect(outcomeOf(report, OAUTH)?.baselineResidualMasking).toContain('attended');
  });

  it('raw stdout is retained verbatim for every run, under its run name, before any parsing', () => {
    const io = fakeIo();
    runMcpConformance(io, verdictInput);
    expect(io.retained.get(LATEST)).toBe(LATEST_RAW);
    expect(io.retained.get(PROTOCOL)).toBe(PROTOCOL_RAW);
    expect(io.retained.get(OAUTH)).toBe(OAUTH_RAW);
  });

  it('a protocol run whose report states another revision fails rather than being verdicted as it', () => {
    // The 2025-11-25 capture answered for the 2026-07-28 run: the vendor did
    // not honour the pin, and the 2026-07-28 baseline must not judge it.
    const io = fakeIo({
      runResults: { [LATEST]: ok({ exitCode: 1, stdout: PROTOCOL_RAW, stderr: '' }) },
    });
    const { report, exitCode } = runMcpConformance(io, verdictInput);
    expect(exitCode).toBe(1);
    const latest = outcomeOf(report, LATEST);
    expect(latest?.verdict).toBe('fail');
    expect(reasonsOf(latest)).toContain('"2025-11-25" but the run pinned 2026-07-28');
    expect(outcomeOf(report, PROTOCOL)?.verdict).toBe('pass');
  });

  it('a pinned run whose report states no protocol revision fails rather than being verdicted', () => {
    const parsed = parseReport(PROTOCOL_RAW);
    const unstated = JSON.stringify({
      ...parsed,
      score: { ...parsed.score, protocolVersion: undefined },
      profile: { ...parsed.profile, protocolVersion: undefined },
    });
    const io = fakeIo({
      runResults: { [PROTOCOL]: ok({ exitCode: 1, stdout: unstated, stderr: '' }) },
    });
    const { report } = runMcpConformance(io, verdictInput);
    const protocol = outcomeOf(report, PROTOCOL);
    expect(protocol?.verdict).toBe('fail');
    expect(reasonsOf(protocol)).toContain('states no protocol revision');
  });

  it('an exit code outside {0, 1} is an operational failure naming the code, never a verdict', () => {
    const io = fakeIo({
      runResults: {
        [PROTOCOL]: ok({ exitCode: 2, stdout: PROTOCOL_RAW, stderr: 'usage: mcpjam …' }),
      },
    });
    const { report, exitCode } = runMcpConformance(io, verdictInput);
    expect(exitCode).toBe(1);
    const protocol = outcomeOf(report, PROTOCOL);
    expect(protocol?.verdict).toBe('fail');
    expect(reasonsOf(protocol)).toContain('exited operationally (exit 2)');
    // Retention ran before the operational verdict: the raw stdout survives.
    expect(io.retained.get(PROTOCOL)).toBe(PROTOCOL_RAW);
  });

  it('a launch failure fails that suite by name without aborting the rest', () => {
    const io = fakeIo({
      runResults: {
        [LATEST]: err(new Error('spawn ENOENT')),
        [PROTOCOL]: err(new Error('spawn ENOENT')),
        [OAUTH]: err(new Error('spawn ENOENT')),
      },
    });
    const { report, exitCode } = runMcpConformance(io, verdictInput);
    expect(exitCode).toBe(1);
    expect(report.suites).toHaveLength(3);
    for (const suite of report.suites) {
      expect(suite.verdict).toBe('fail');
      expect(reasonsOf(suite)).toContain('spawn ENOENT');
    }
  });

  it('unparseable stdout is a loud failure naming the suite, the syntax cause, and the retained path', () => {
    const io = fakeIo({
      runResults: { [PROTOCOL]: ok({ exitCode: 1, stdout: 'not json at all', stderr: '' }) },
    });
    const { report, exitCode } = runMcpConformance(io, verdictInput);
    expect(exitCode).toBe(1);
    const protocol = outcomeOf(report, PROTOCOL);
    expect(protocol?.verdict).toBe('fail');
    expect(reasonsOf(protocol)).toContain(`"${PROTOCOL}" run was not JSON`);
    expect(reasonsOf(protocol)).toContain(`tmp/mcp-conformance/test/${PROTOCOL}.json`);
    // Retention happened even though parsing failed — the evidence survives.
    expect(io.retained.get(PROTOCOL)).toBe('not json at all');
    // The other suite still ran and passed.
    expect(outcomeOf(report, OAUTH)?.verdict).toBe('pass');
  });

  it('a report whose groups carry zero cases fails at the parse boundary — no vacuous pass', () => {
    const emptyRun = JSON.stringify({
      schemaVersion: 1,
      kind: 'suite',
      name: 'protocol',
      passed: true,
      durationMs: 1,
      groups: [{ id: 'g', title: 't', target: TARGET, passed: true, durationMs: 1, cases: [] }],
    });
    const io = fakeIo({
      runResults: { [PROTOCOL]: ok({ exitCode: 0, stdout: emptyRun, stderr: '' }) },
    });
    const { report } = runMcpConformance(io, verdictInput);
    expect(reasonsOf(outcomeOf(report, PROTOCOL))).toContain('at least one check case');
  });

  it('a reporter schemaVersion bump fails at the parse boundary, never half-matches', () => {
    const io = fakeIo({
      runResults: {
        [PROTOCOL]: ok({ exitCode: 1, stdout: rawWithSchemaVersion(PROTOCOL_RAW, 2), stderr: '' }),
      },
    });
    const { report } = runMcpConformance(io, verdictInput);
    expect(reasonsOf(outcomeOf(report, PROTOCOL))).toContain('schemaVersion');
  });

  it('a parse failure preserves the mcpjam stderr diagnostic as a bounded excerpt', () => {
    const io = fakeIo({
      runResults: {
        [PROTOCOL]: ok({ exitCode: 2, stdout: 'usage: mcpjam', stderr: 'unknown flag --reporter' }),
      },
    });
    const { report } = runMcpConformance(io, verdictInput);
    expect(reasonsOf(outcomeOf(report, PROTOCOL))).toContain(
      'mcpjam stderr: unknown flag --reporter',
    );
  });

  it('an over-long stderr diagnostic is truncated EXPLICITLY, never silently', () => {
    const io = fakeIo({
      runResults: {
        [PROTOCOL]: ok({ exitCode: 1, stdout: 'not json', stderr: 'x'.repeat(5000) }),
      },
    });
    const { report } = runMcpConformance(io, verdictInput);
    expect(reasonsOf(outcomeOf(report, PROTOCOL))).toContain('(truncated from 5000 trimmed chars)');
  });

  it('simultaneous failures compose — unparseable stdout and failed retention are both reported', () => {
    const io = fakeIo({
      runResults: { [PROTOCOL]: ok({ exitCode: 1, stdout: 'not json', stderr: '' }) },
      retention: { [PROTOCOL]: { ok: false, error: 'disk full' } },
    });
    const { report } = runMcpConformance(io, { ...verdictInput, suites: ['protocol'] });
    const protocol = outcomeOf(report, PROTOCOL);
    expect(protocol?.verdict).toBe('fail');
    expect(reasonsOf(protocol)).toContain('was not JSON');
    expect(reasonsOf(protocol)).toContain('raw-report retention failed: disk full');
  });

  it('retention failure is loud even when the comparison itself passes', () => {
    const io = fakeIo({ retention: { [PROTOCOL]: { ok: false, error: 'disk full' } } });
    const { report, exitCode } = runMcpConformance(io, {
      ...verdictInput,
      suites: ['protocol'],
    });
    expect(exitCode).toBe(1);
    expect(outcomeOf(report, PROTOCOL)?.verdict).toBe('fail');
    expect(reasonsOf(outcomeOf(report, PROTOCOL))).toContain('disk full');
  });

  it('a missing baseline fails the run FAST — nothing launches, and the failure names --seed', () => {
    const io = fakeIo();
    const { report, exitCode } = runMcpConformance(io, {
      ...verdictInput,
      baselines: { [PROTOCOL]: UNATTENDED_BASELINES[PROTOCOL] },
    });
    expect(exitCode).toBe(1);
    // Entry validation: no suite ran, no network, no retention.
    expect(io.retained.size).toBe(0);
    const oauth = outcomeOf(report, OAUTH);
    expect(oauth?.verdict).toBe('fail');
    expect(reasonsOf(oauth)).toContain('no unattended baseline');
    expect(reasonsOf(oauth)).toContain('--seed');
    // The suite whose baseline was fine reports the entry-validation abort.
    const protocol = outcomeOf(report, PROTOCOL);
    expect(protocol?.verdict).toBe('fail');
    expect(reasonsOf(protocol)).toContain('not run: entry validation failed');
  });

  it('an invalid baseline fails fast with its true cause, never masquerading as absent', () => {
    const io = fakeIo();
    const { report, exitCode } = runMcpConformance(io, {
      ...verdictInput,
      baselines: {
        ...UNATTENDED_BASELINES,
        [OAUTH]: {
          kind: 'invalid',
          reason: 'oauth-dcr-2025-11-25-unattended.json is not valid JSON: boom',
        },
      },
    });
    expect(exitCode).toBe(1);
    expect(io.retained.size).toBe(0);
    const oauth = outcomeOf(report, OAUTH);
    expect(oauth?.verdict).toBe('fail');
    expect(reasonsOf(oauth)).toContain('unusable');
    expect(reasonsOf(oauth)).toContain('not valid JSON: boom');
  });
});

describe('runMcpConformance — seed operation (capture-only)', () => {
  const seedInput = {
    target: TARGET,
    operation: 'seed' as const,
    mode: 'unattended' as const,
    suites: UNATTENDED_SUITES,
    baselines: {},
  };

  it('captures and passes with NO baselines at all — the authoring path', () => {
    const io = fakeIo();
    const { report, exitCode } = runMcpConformance(io, seedInput);
    expect(report.operation).toBe('seed');
    expect(report.verdict).toBe('pass');
    expect(exitCode).toBe(0);
    expect(io.retained.get(PROTOCOL)).toBe(PROTOCOL_RAW);
    expect(io.retained.get(OAUTH)).toBe(OAUTH_RAW);
    for (const suite of report.suites) {
      expect(suite.verdict).toBe('pass');
      expect(suite.rawReportPath).toBeDefined();
      expect(suite.divergences).toEqual([]);
    }
  });

  it('an unparseable capture fails the seed run with the syntax cause and stderr diagnostic', () => {
    // exitCode 1 is the vendor's verdict-neutral normal: the run reaches the
    // parse boundary. An exit OUTSIDE {0, 1} now fails earlier as
    // operational-exit — that path has its own test in the verdict describe.
    const io = fakeIo({
      runResults: { [PROTOCOL]: ok({ exitCode: 1, stdout: 'not json', stderr: 'boom detail' }) },
    });
    const { report, exitCode } = runMcpConformance(io, seedInput);
    expect(exitCode).toBe(1);
    const protocol = outcomeOf(report, PROTOCOL);
    expect(protocol?.verdict).toBe('fail');
    expect(reasonsOf(protocol)).toContain('was not JSON');
    expect(reasonsOf(protocol)).toContain('mcpjam stderr: boom detail');
  });

  it('a retention failure fails the seed run — capture IS the operation', () => {
    const io = fakeIo({ retention: { [OAUTH]: { ok: false, error: 'disk full' } } });
    const { report, exitCode } = runMcpConformance(io, seedInput);
    expect(exitCode).toBe(1);
    expect(reasonsOf(outcomeOf(report, OAUTH))).toContain('disk full');
  });
});

describe('round-3 review cures — vendor-dispatch identity and warning preservation', () => {
  const verdictInput = {
    target: TARGET,
    operation: 'verdict' as const,
    mode: 'unattended' as const,
    suites: UNATTENDED_SUITES,
    baselines: UNATTENDED_BASELINES,
  };

  it('a report from a different subcommand fails the suite rather than being verdicted as it', () => {
    // The realistic path is an in-range mcpjam update re-pointing a
    // subcommand: structurally valid JSON, wrong suite. Verdicting it would
    // label another suite's capture with this suite's name.
    const io = fakeIo({
      runResults: { [PROTOCOL]: ok({ exitCode: 1, stdout: OAUTH_RAW, stderr: '' }) },
    });

    const { report, exitCode } = runMcpConformance(io, verdictInput);

    const protocol = outcomeOf(report, PROTOCOL);
    expect(exitCode).toBe(1);
    expect(protocol?.verdict).toBe('fail');
    expect(reasonsOf(protocol)).toContain('oauth-conformance');
    expect(reasonsOf(protocol)).toContain('do not author a baseline from this capture');
  });

  it('a vendor warning on a PASSING run is preserved as a diagnostic, never dropped', () => {
    // The run parses, matches its baseline and passes; without this the
    // deprecation warning exists only in a stream nobody reads.
    const io = fakeIo({
      runResults: {
        [PROTOCOL]: ok({
          exitCode: 1,
          stdout: PROTOCOL_RAW,
          stderr: 'DeprecationWarning: --reporter json-summary will be renamed',
        }),
      },
    });

    const { report } = runMcpConformance(io, verdictInput);

    const protocol = outcomeOf(report, PROTOCOL);
    expect(protocol?.verdict).toBe('pass');
    expect(protocol?.mcpjamStderr).toContain('DeprecationWarning');
  });

  it('a silent stderr adds no diagnostic field', () => {
    const { report } = runMcpConformance(fakeIo(), verdictInput);

    expect(outcomeOf(report, PROTOCOL)?.mcpjamStderr).toBeUndefined();
  });
});

describe('round-8 review cures — report provenance is verified against the request', () => {
  const verdictInput = {
    target: TARGET,
    operation: 'verdict' as const,
    mode: 'unattended' as const,
    suites: ['protocol' as const],
    baselines: UNATTENDED_BASELINES,
  };

  it('a capture of a DIFFERENT deployment fails rather than being verdicted as the requested one', () => {
    // The realistic path: an in-range mcpjam misroutes or reinterprets --url.
    // Baselines are deliberately target-agnostic, so comparison alone would
    // pass and the aggregate would label another deployment's result with the
    // requested target — false assurance about a live surface.
    const otherDeployment = PROTOCOL_RAW.replaceAll(
      TARGET,
      'https://curriculum-mcp-staging.oaknational.dev/mcp',
    );
    const io = fakeIo({
      runResults: { [PROTOCOL]: ok({ exitCode: 1, stdout: otherDeployment, stderr: '' }) },
    });

    const { report, exitCode } = runMcpConformance(io, verdictInput);

    expect(exitCode).toBe(1);
    const protocol = outcomeOf(report, PROTOCOL);
    expect(protocol?.verdict).toBe('fail');
    expect(reasonsOf(protocol)).toContain('staging');
    expect(reasonsOf(protocol)).toContain('different deployment');
  });

  it('a trailing slash is not a provenance mismatch', () => {
    // URL-normalised comparison: the request and the report may spell the same
    // endpoint differently without that being tool drift.
    const { report } = runMcpConformance(fakeIo(), { ...verdictInput, target: `${TARGET}/` });

    expect(outcomeOf(report, PROTOCOL)?.verdict).toBe('pass');
  });
});

describe('round-5 review cures — an empty group cannot hide behind a populated one', () => {
  it('a group that emitted zero cases fails at the parse boundary, even beside a populated group', () => {
    // The realistic path: an in-range mcpjam adds a group that fails during
    // setup and so emits no cases. Comparison flattens groups into a case map
    // and never reads `group.passed`, so the empty group contributes nothing
    // and the run would verdict `pass` — while the SAME group emitting even
    // one case would fire `novel-check`. The drift tripwire must not have a
    // hole exactly where the vendor fails hardest.
    const withEmptyFailedGroup = JSON.stringify({
      schemaVersion: 1,
      kind: 'protocol-conformance',
      name: 'protocol',
      passed: false,
      durationMs: 2,
      groups: [
        {
          id: 'populated',
          title: 'populated',
          target: TARGET,
          passed: true,
          durationMs: 1,
          cases: [
            { id: 'check_one', title: 'one', category: 'posture', status: 'passed', durationMs: 1 },
          ],
        },
        {
          id: 'setup-failed',
          title: 'setup',
          target: TARGET,
          passed: false,
          durationMs: 1,
          cases: [],
        },
      ],
    });
    const io = fakeIo({
      runResults: { [PROTOCOL]: ok({ exitCode: 1, stdout: withEmptyFailedGroup, stderr: '' }) },
    });

    const { report, exitCode } = runMcpConformance(io, {
      target: TARGET,
      operation: 'verdict' as const,
      mode: 'unattended' as const,
      suites: ['protocol'],
      baselines: UNATTENDED_BASELINES,
    });

    expect(exitCode).toBe(1);
    expect(reasonsOf(outcomeOf(report, PROTOCOL))).toContain(
      'every json-summary group must contain at least one check case',
    );
  });
});

describe('round-4 review cures — vacuous-plan and whitespace failure fragments', () => {
  it('an empty suite plan fails rather than passing vacuously', () => {
    // `every` over an empty array is true: a run that launched nothing would
    // otherwise report pass and exit 0.
    const { report, exitCode } = runMcpConformance(fakeIo(), {
      target: TARGET,
      operation: 'verdict' as const,
      mode: 'unattended' as const,
      suites: [],
      baselines: UNATTENDED_BASELINES,
    });

    expect(exitCode).toBe(1);
    expect(report.verdict).toBe('fail');
    expect(report.suites).toEqual([]);
  });
});

describe('the vendor report data rides each suite outcome as data, never as the verdict', () => {
  const verdictInput = {
    target: TARGET,
    operation: 'verdict' as const,
    mode: 'unattended' as const,
    suites: UNATTENDED_SUITES,
    baselines: UNATTENDED_BASELINES,
  };

  it('a verdict outcome carries the vendor outcome, score, profile and every skip with its reason', () => {
    const { report } = runMcpConformance(fakeIo(), verdictInput);
    const protocol = requireDefined(outcomeOf(report, PROTOCOL), 'protocol outcome');
    const data = requireDefined(protocol.reportData, 'protocol report data');
    expect(protocol.verdict).toBe('pass');
    expect(protocol.pendingDivergences).toEqual([]);
    expect(data.outcome).toBe('failed');
    expect(data.score?.couldNotRun).toBe(31);
    expect(data.profile?.profileId).toBe('mcp-protocol');
    expect(data.skips).toHaveLength(72);
    const ping = requireDefined(
      data.skips.find((skip) => skip.checkId === 'ping'),
      'ping skip',
    );
    expect(ping.skipReason).toBe('could-not-run');
    expect(ping.reason).toContain('Server Initialize');
  });

  it('an incomplete run carries its reason as data', () => {
    const incomplete = JSON.stringify({
      ...parseReport(OAUTH_RAW),
      outcome: 'incomplete',
      incompleteReason: '2 of 4 selected check(s) could not run',
    });
    const io = fakeIo({
      runResults: { [OAUTH]: ok({ exitCode: 1, stdout: incomplete, stderr: '' }) },
    });
    const { report } = runMcpConformance(io, verdictInput);
    const oauth = outcomeOf(report, OAUTH);
    expect(oauth?.reportData?.incompleteReason).toContain('could not run');
    expect(oauth?.divergences).toEqual([expect.objectContaining({ kind: 'outcome-mismatch' })]);
    expect(oauth?.verdict).toBe('fail');
  });

  it('pending drift rides the outcome in its own list and the suite still passes', () => {
    const parsed = parseReport(PROTOCOL_RAW);
    const drifted = JSON.stringify({
      ...parsed,
      groups: parsed.groups.map((group) => ({
        ...group,
        cases: group.cases.map((c) =>
          c.id === 'meta-key-prefix-label-chars'
            ? { ...c, status: 'failed', skipReason: undefined }
            : c,
        ),
      })),
    });
    const io = fakeIo({
      runResults: { [PROTOCOL]: ok({ exitCode: 1, stdout: drifted, stderr: '' }) },
    });
    const { report, exitCode } = runMcpConformance(io, verdictInput);
    const protocol = outcomeOf(report, PROTOCOL);
    expect(exitCode).toBe(0);
    expect(protocol?.verdict).toBe('pass');
    expect(protocol?.pendingDivergences).toEqual([
      expect.objectContaining({
        kind: 'unexpected-failure',
        checkId: 'meta-key-prefix-label-chars',
      }),
    ]);
  });

  it('a seed capture carries the same report data for authoring the baseline', () => {
    const { report } = runMcpConformance(fakeIo(), {
      target: TARGET,
      operation: 'seed',
      mode: 'unattended',
      suites: UNATTENDED_SUITES,
      baselines: {},
    });
    const oauth = outcomeOf(report, OAUTH);
    expect(oauth?.reportData?.outcome).toBe('failed');
    expect(oauth?.reportData?.score?.protocolVersion).toBe('2025-11-25');
    expect(oauth?.reportData?.profile).toBeUndefined();
  });
});
