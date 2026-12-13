import { err, ok } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { runMcpConformance } from '../../src/mcp-conformance/report.js';
import { UNATTENDED_SUITES } from '../../src/mcp-conformance/runner.js';
import {
  fakeIo,
  LATEST,
  LATEST_RAW,
  OAUTH,
  OAUTH_LATEST,
  OAUTH_LATEST_RAW,
  OAUTH_RAW,
  outcomeOf,
  PROTOCOL,
  PROTOCOL_RAW,
  reasonsOf,
  TARGET,
  UNATTENDED_BASELINES,
  OAUTH_CLIENT_ID,
} from './test-helpers/conformance-fakes.js';
import { type BaselineLoadOutcome } from '../../src/mcp-conformance/io-port.js';
import {
  cloneBaseline,
  loadBaseline,
  parseReport,
  rawWithSchemaVersion,
} from './test-helpers/fixture-loader.js';
import { requireDefined } from './test-helpers/guards.js';

describe('runMcpConformance — verdict operation', () => {
  const verdictInput = {
    target: TARGET,
    operation: 'verdict' as const,
    mode: 'unattended' as const,
    oauthClientId: OAUTH_CLIENT_ID,
    suites: UNATTENDED_SUITES,
    baselines: UNATTENDED_BASELINES,
  };

  it('the unattended plan against the closed-port captures verdicts pass with exit 0', async () => {
    const { report, exitCode } = await runMcpConformance(fakeIo(), verdictInput);
    expect(report.operation).toBe('verdict');
    expect(report.verdict).toBe('pass');
    expect(exitCode).toBe(0);
    expect(report.suites.map((s) => [s.suite, s.protocolVersion, s.verdict])).toEqual([
      ['protocol', '2026-07-28', 'pass'],
      ['protocol', '2025-11-25', 'pass'],
      ['oauth', '2026-07-28', 'pass'],
      ['oauth', '2025-11-25', 'pass'],
    ]);
    expect(report.suites.every((s) => s.failureReasons.length === 0)).toBe(true);
    // The oauth baseline's named residual masking window rides the outcome.
    expect(outcomeOf(report, OAUTH)?.baselineResidualMasking).toContain('attended');
  });

  it('raw stdout is retained verbatim for every run, under its run name, before any parsing', async () => {
    const io = fakeIo();
    await runMcpConformance(io, verdictInput);
    expect(io.retained.get(LATEST)).toBe(LATEST_RAW);
    expect(io.retained.get(PROTOCOL)).toBe(PROTOCOL_RAW);
    expect(io.retained.get(OAUTH_LATEST)).toBe(OAUTH_LATEST_RAW);
    expect(io.retained.get(OAUTH)).toBe(OAUTH_RAW);
  });

  it('a protocol run whose report states another revision fails rather than being verdicted as it', async () => {
    // The 2025-11-25 capture answered for the 2026-07-28 run: the vendor did
    // not honour the pin, and the 2026-07-28 baseline must not judge it.
    const io = fakeIo({
      runResults: { [LATEST]: ok({ exitCode: 1, stdout: PROTOCOL_RAW, stderr: '' }) },
    });
    const { report, exitCode } = await runMcpConformance(io, verdictInput);
    expect(exitCode).toBe(1);
    const latest = outcomeOf(report, LATEST);
    expect(latest?.verdict).toBe('fail');
    expect(reasonsOf(latest)).toContain('"2025-11-25" but the run pinned 2026-07-28');
    expect(outcomeOf(report, PROTOCOL)?.verdict).toBe('pass');
  });

  it('a pinned run whose report states no protocol revision fails rather than being verdicted', async () => {
    const parsed = parseReport(PROTOCOL_RAW);
    const unstated = JSON.stringify({
      ...parsed,
      score: { ...parsed.score, protocolVersion: undefined },
      profile: { ...parsed.profile, protocolVersion: undefined },
    });
    const io = fakeIo({
      runResults: { [PROTOCOL]: ok({ exitCode: 1, stdout: unstated, stderr: '' }) },
    });
    const { report } = await runMcpConformance(io, verdictInput);
    const protocol = outcomeOf(report, PROTOCOL);
    expect(protocol?.verdict).toBe('fail');
    expect(reasonsOf(protocol)).toContain('states no protocol revision');
  });

  it("an exit code other than 0, 1 or an incomplete run's 3 is an operational failure naming the code, never a verdict", async () => {
    const io = fakeIo({
      runResults: {
        [PROTOCOL]: ok({ exitCode: 2, stdout: PROTOCOL_RAW, stderr: 'usage: mcpjam …' }),
      },
    });
    const { report, exitCode } = await runMcpConformance(io, verdictInput);
    expect(exitCode).toBe(1);
    const protocol = outcomeOf(report, PROTOCOL);
    expect(protocol?.verdict).toBe('fail');
    expect(reasonsOf(protocol)).toContain('exited operationally (exit 2)');
    // Retention ran before the operational verdict: the raw stdout survives.
    expect(io.retained.get(PROTOCOL)).toBe(PROTOCOL_RAW);
  });

  it('exit 3 with a report whose outcome is not incomplete is an operational failure, never a verdict', async () => {
    // The vendor exits 3 only for an incomplete run; the closed-port capture's
    // outcome is "failed", so this pair is the tool failing, not a verdict.
    const io = fakeIo({
      runResults: { [OAUTH]: ok({ exitCode: 3, stdout: OAUTH_RAW, stderr: '' }) },
    });
    const { report, exitCode } = await runMcpConformance(io, verdictInput);
    expect(exitCode).toBe(1);
    const oauth = outcomeOf(report, OAUTH);
    expect(oauth?.verdict).toBe('fail');
    expect(reasonsOf(oauth)).toContain('exited operationally (exit 3)');
    expect(reasonsOf(oauth)).toContain('the report\'s outcome is "failed"');
    expect(oauth?.divergences).toEqual([]);
    expect(io.retained.get(OAUTH)).toBe(OAUTH_RAW);
  });

  it('exit 3 with stdout that is not a report is an operational failure, never a verdict', async () => {
    const io = fakeIo({
      runResults: { [OAUTH]: ok({ exitCode: 3, stdout: 'not json', stderr: '' }) },
    });
    const { report, exitCode } = await runMcpConformance(io, verdictInput);
    expect(exitCode).toBe(1);
    const oauth = outcomeOf(report, OAUTH);
    expect(oauth?.verdict).toBe('fail');
    expect(reasonsOf(oauth)).toContain('exited operationally (exit 3)');
    expect(reasonsOf(oauth)).toContain('was not JSON');
  });

  it('exit 3 with a report that states no outcome is an operational failure, never a verdict', async () => {
    // Only a stated "incomplete" admits exit 3: a report without an outcome
    // is read as passed or failed, never as incomplete.
    const unstated = JSON.stringify({ ...parseReport(OAUTH_RAW), outcome: undefined });
    const io = fakeIo({
      runResults: { [OAUTH]: ok({ exitCode: 3, stdout: unstated, stderr: '' }) },
    });
    const { report } = await runMcpConformance(io, verdictInput);
    const oauth = outcomeOf(report, OAUTH);
    expect(oauth?.verdict).toBe('fail');
    expect(reasonsOf(oauth)).toContain('exited operationally (exit 3)');
  });

  it('an expected incomplete outcome stays green through the exit-3 gate', async () => {
    // The vendor exits 3 for an incomplete run; a baseline that pins the
    // outcome as incomplete passes while the run stays incomplete.
    const incomplete = JSON.stringify({
      ...parseReport(OAUTH_RAW),
      outcome: 'incomplete',
      incompleteReason: '2 of 4 selected check(s) could not run',
    });
    const expectsIncomplete: BaselineLoadOutcome = {
      kind: 'loaded',
      baseline: {
        ...cloneBaseline(loadBaseline('oauth-preregistered-2025-11-25-unattended.json')),
        expected_outcome: 'incomplete',
      },
    };
    const io = fakeIo({
      runResults: { [OAUTH]: ok({ exitCode: 3, stdout: incomplete, stderr: '' }) },
    });
    const { report, exitCode } = await runMcpConformance(io, {
      ...verdictInput,
      baselines: { ...UNATTENDED_BASELINES, [OAUTH]: expectsIncomplete },
    });
    expect(exitCode).toBe(0);
    const oauth = outcomeOf(report, OAUTH);
    expect(oauth?.verdict).toBe('pass');
    expect(oauth?.mcpjamExitCode).toBe(3);
    expect(oauth?.reportData?.outcome).toBe('incomplete');
  });

  it('a launch failure fails that suite by name without aborting the rest', async () => {
    const io = fakeIo({
      runResults: {
        [LATEST]: err(new Error('spawn ENOENT')),
        [PROTOCOL]: err(new Error('spawn ENOENT')),
        [OAUTH_LATEST]: err(new Error('spawn ENOENT')),
        [OAUTH]: err(new Error('spawn ENOENT')),
      },
    });
    const { report, exitCode } = await runMcpConformance(io, verdictInput);
    expect(exitCode).toBe(1);
    expect(report.suites).toHaveLength(4);
    for (const suite of report.suites) {
      expect(suite.verdict).toBe('fail');
      expect(reasonsOf(suite)).toContain('spawn ENOENT');
    }
  });

  it('unparseable stdout is a loud failure naming the suite, the syntax cause, and the retained path', async () => {
    const io = fakeIo({
      runResults: { [PROTOCOL]: ok({ exitCode: 1, stdout: 'not json at all', stderr: '' }) },
    });
    const { report, exitCode } = await runMcpConformance(io, verdictInput);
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

  it('a report whose groups carry zero cases fails at the parse boundary — no vacuous pass', async () => {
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
    const { report } = await runMcpConformance(io, verdictInput);
    expect(reasonsOf(outcomeOf(report, PROTOCOL))).toContain('at least one check case');
  });

  it('a reporter schemaVersion bump fails at the parse boundary, never half-matches', async () => {
    const io = fakeIo({
      runResults: {
        [PROTOCOL]: ok({ exitCode: 1, stdout: rawWithSchemaVersion(PROTOCOL_RAW, 2), stderr: '' }),
      },
    });
    const { report } = await runMcpConformance(io, verdictInput);
    expect(reasonsOf(outcomeOf(report, PROTOCOL))).toContain('schemaVersion');
  });

  it('a parse failure preserves the mcpjam stderr diagnostic as a bounded excerpt', async () => {
    const io = fakeIo({
      runResults: {
        [PROTOCOL]: ok({ exitCode: 2, stdout: 'usage: mcpjam', stderr: 'unknown flag --reporter' }),
      },
    });
    const { report } = await runMcpConformance(io, verdictInput);
    expect(reasonsOf(outcomeOf(report, PROTOCOL))).toContain(
      'mcpjam stderr: unknown flag --reporter',
    );
  });

  it('an over-long stderr diagnostic is truncated EXPLICITLY, never silently', async () => {
    const io = fakeIo({
      runResults: {
        [PROTOCOL]: ok({ exitCode: 1, stdout: 'not json', stderr: 'x'.repeat(5000) }),
      },
    });
    const { report } = await runMcpConformance(io, verdictInput);
    expect(reasonsOf(outcomeOf(report, PROTOCOL))).toContain('(truncated from 5000 trimmed chars)');
  });

  it('simultaneous failures compose — unparseable stdout and failed retention are both reported', async () => {
    const io = fakeIo({
      runResults: { [PROTOCOL]: ok({ exitCode: 1, stdout: 'not json', stderr: '' }) },
      retention: { [PROTOCOL]: { ok: false, error: 'disk full' } },
    });
    const { report } = await runMcpConformance(io, { ...verdictInput, suites: ['protocol'] });
    const protocol = outcomeOf(report, PROTOCOL);
    expect(protocol?.verdict).toBe('fail');
    expect(reasonsOf(protocol)).toContain('was not JSON');
    expect(reasonsOf(protocol)).toContain('raw-report retention failed: disk full');
  });

  it('retention failure is loud even when the comparison itself passes', async () => {
    const io = fakeIo({ retention: { [PROTOCOL]: { ok: false, error: 'disk full' } } });
    const { report, exitCode } = await runMcpConformance(io, {
      ...verdictInput,
      suites: ['protocol'],
    });
    expect(exitCode).toBe(1);
    expect(outcomeOf(report, PROTOCOL)?.verdict).toBe('fail');
    expect(reasonsOf(outcomeOf(report, PROTOCOL))).toContain('disk full');
  });

  it('a missing baseline fails the run FAST — nothing launches, and the failure names --seed', async () => {
    const io = fakeIo();
    const { report, exitCode } = await runMcpConformance(io, {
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

  it('an invalid baseline fails fast with its true cause, never masquerading as absent', async () => {
    const io = fakeIo();
    const { report, exitCode } = await runMcpConformance(io, {
      ...verdictInput,
      baselines: {
        ...UNATTENDED_BASELINES,
        [OAUTH]: {
          kind: 'invalid',
          reason: 'oauth-preregistered-2025-11-25-unattended.json is not valid JSON: boom',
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
    oauthClientId: OAUTH_CLIENT_ID,
    suites: UNATTENDED_SUITES,
    baselines: {},
  };

  it('captures and passes with NO baselines at all — the authoring path', async () => {
    const io = fakeIo();
    const { report, exitCode } = await runMcpConformance(io, seedInput);
    expect(report.operation).toBe('seed');
    expect(report.verdict).toBe('pass');
    expect(exitCode).toBe(0);
    expect(io.retained.get(PROTOCOL)).toBe(PROTOCOL_RAW);
    expect(io.retained.get(OAUTH_LATEST)).toBe(OAUTH_LATEST_RAW);
    expect(io.retained.get(OAUTH)).toBe(OAUTH_RAW);
    expect(report.suites.map((suite) => suite.rawReportPath)).toEqual(
      [LATEST, PROTOCOL, OAUTH_LATEST, OAUTH].map(
        (name) => `tmp/mcp-conformance/test/${name}.json`,
      ),
    );
    for (const suite of report.suites) {
      expect(suite.verdict).toBe('pass');
      expect(suite.rawReportPath).toBeDefined();
      expect(suite.divergences).toEqual([]);
    }
  });

  it('an unparseable capture fails the seed run with the syntax cause and stderr diagnostic', async () => {
    // exitCode 1 is a vendor verdict code: the run reaches the parse
    // boundary. Any other exit but an incomplete run's 3 fails earlier as
    // operational-exit — that path has its own tests in the verdict describe.
    const io = fakeIo({
      runResults: { [PROTOCOL]: ok({ exitCode: 1, stdout: 'not json', stderr: 'boom detail' }) },
    });
    const { report, exitCode } = await runMcpConformance(io, seedInput);
    expect(exitCode).toBe(1);
    const protocol = outcomeOf(report, PROTOCOL);
    expect(protocol?.verdict).toBe('fail');
    expect(reasonsOf(protocol)).toContain('was not JSON');
    expect(reasonsOf(protocol)).toContain('mcpjam stderr: boom detail');
  });

  it('an incomplete run that exits 3 is captured and passes the seed', async () => {
    const incomplete = JSON.stringify({
      ...parseReport(OAUTH_RAW),
      outcome: 'incomplete',
      incompleteReason: '2 of 4 selected check(s) could not run',
    });
    const io = fakeIo({
      runResults: { [OAUTH]: ok({ exitCode: 3, stdout: incomplete, stderr: '' }) },
    });
    const { report, exitCode } = await runMcpConformance(io, seedInput);
    expect(exitCode).toBe(0);
    const oauth = outcomeOf(report, OAUTH);
    expect(oauth?.verdict).toBe('pass');
    expect(oauth?.reportData?.outcome).toBe('incomplete');
    expect(io.retained.get(OAUTH)).toBe(incomplete);
  });

  it('a retention failure fails the seed run — capture IS the operation', async () => {
    const io = fakeIo({ retention: { [OAUTH]: { ok: false, error: 'disk full' } } });
    const { report, exitCode } = await runMcpConformance(io, seedInput);
    expect(exitCode).toBe(1);
    expect(reasonsOf(outcomeOf(report, OAUTH))).toContain('disk full');
  });
});

describe('round-3 review cures — vendor-dispatch identity and warning preservation', () => {
  const verdictInput = {
    target: TARGET,
    operation: 'verdict' as const,
    mode: 'unattended' as const,
    oauthClientId: OAUTH_CLIENT_ID,
    suites: UNATTENDED_SUITES,
    baselines: UNATTENDED_BASELINES,
  };

  it('a report from a different subcommand fails the suite rather than being verdicted as it', async () => {
    // The realistic path is an in-range mcpjam update re-pointing a
    // subcommand: structurally valid JSON, wrong suite. Verdicting it would
    // label another suite's capture with this suite's name.
    const io = fakeIo({
      runResults: { [PROTOCOL]: ok({ exitCode: 1, stdout: OAUTH_RAW, stderr: '' }) },
    });

    const { report, exitCode } = await runMcpConformance(io, verdictInput);

    const protocol = outcomeOf(report, PROTOCOL);
    expect(exitCode).toBe(1);
    expect(protocol?.verdict).toBe('fail');
    expect(reasonsOf(protocol)).toContain('oauth-conformance');
    expect(reasonsOf(protocol)).toContain('do not author a baseline from this capture');
  });

  it('a vendor warning on a PASSING run is preserved as a diagnostic, never dropped', async () => {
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

    const { report } = await runMcpConformance(io, verdictInput);

    const protocol = outcomeOf(report, PROTOCOL);
    expect(protocol?.verdict).toBe('pass');
    expect(protocol?.mcpjamStderr).toContain('DeprecationWarning');
  });

  it('a silent stderr adds no diagnostic field', async () => {
    const { report } = await runMcpConformance(fakeIo(), verdictInput);

    expect(outcomeOf(report, PROTOCOL)?.mcpjamStderr).toBeUndefined();
  });
});

describe('round-8 review cures — report provenance is verified against the request', () => {
  const verdictInput = {
    target: TARGET,
    operation: 'verdict' as const,
    mode: 'unattended' as const,
    oauthClientId: OAUTH_CLIENT_ID,
    suites: ['protocol' as const],
    baselines: UNATTENDED_BASELINES,
  };

  it('a capture of a DIFFERENT deployment fails rather than being verdicted as the requested one', async () => {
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

    const { report, exitCode } = await runMcpConformance(io, verdictInput);

    expect(exitCode).toBe(1);
    const protocol = outcomeOf(report, PROTOCOL);
    expect(protocol?.verdict).toBe('fail');
    expect(reasonsOf(protocol)).toContain('staging');
    expect(reasonsOf(protocol)).toContain('different deployment');
  });

  it('a trailing slash is not a provenance mismatch', async () => {
    // URL-normalised comparison: the request and the report may spell the same
    // endpoint differently without that being tool drift.
    const { report } = await runMcpConformance(fakeIo(), { ...verdictInput, target: `${TARGET}/` });

    expect(outcomeOf(report, PROTOCOL)?.verdict).toBe('pass');
  });
});

describe('round-5 review cures — an empty group cannot hide behind a populated one', () => {
  it('a group that emitted zero cases fails at the parse boundary, even beside a populated group', async () => {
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

    const { report, exitCode } = await runMcpConformance(io, {
      target: TARGET,
      operation: 'verdict' as const,
      mode: 'unattended' as const,
      oauthClientId: OAUTH_CLIENT_ID,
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
  it('an empty suite plan fails rather than passing vacuously', async () => {
    // `every` over an empty array is true: a run that launched nothing would
    // otherwise report pass and exit 0.
    const { report, exitCode } = await runMcpConformance(fakeIo(), {
      target: TARGET,
      operation: 'verdict' as const,
      mode: 'unattended' as const,
      oauthClientId: OAUTH_CLIENT_ID,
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
    oauthClientId: OAUTH_CLIENT_ID,
    suites: UNATTENDED_SUITES,
    baselines: UNATTENDED_BASELINES,
  };

  it('a verdict outcome carries the vendor outcome, score, profile and every skip with its reason', async () => {
    const { report } = await runMcpConformance(fakeIo(), verdictInput);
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

  it('an incomplete run carries its reason as data', async () => {
    const incomplete = JSON.stringify({
      ...parseReport(OAUTH_RAW),
      outcome: 'incomplete',
      incompleteReason: '2 of 4 selected check(s) could not run',
    });
    const io = fakeIo({
      runResults: { [OAUTH]: ok({ exitCode: 3, stdout: incomplete, stderr: '' }) },
    });
    const { report } = await runMcpConformance(io, verdictInput);
    const oauth = outcomeOf(report, OAUTH);
    expect(oauth?.reportData?.incompleteReason).toContain('could not run');
    expect(oauth?.divergences).toEqual([expect.objectContaining({ kind: 'outcome-mismatch' })]);
    expect(oauth?.verdict).toBe('fail');
  });

  it('pending drift rides the outcome in its own list and the suite still passes', async () => {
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
    const { report, exitCode } = await runMcpConformance(io, verdictInput);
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

  it('a seed capture carries the same report data for authoring the baseline', async () => {
    const { report } = await runMcpConformance(fakeIo(), {
      target: TARGET,
      operation: 'seed',
      mode: 'unattended',
      oauthClientId: OAUTH_CLIENT_ID,
      suites: UNATTENDED_SUITES,
      baselines: {},
    });
    const oauth = outcomeOf(report, OAUTH);
    expect(oauth?.reportData?.outcome).toBe('failed');
    expect(oauth?.reportData?.score?.protocolVersion).toBe('2025-11-25');
    expect(oauth?.reportData?.profile).toBeUndefined();
  });
});
