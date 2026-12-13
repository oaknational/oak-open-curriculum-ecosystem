import { describe, expect, it } from 'vitest';

import { compareRunToBaseline } from '../../src/mcp-conformance/baseline.js';
import { baselineSchema } from '../../src/mcp-conformance/baseline-schema.js';
import { type McpjamCase, type McpjamReport } from '../../src/mcp-conformance/report-schema.js';
import {
  cloneBaseline,
  loadBaseline,
  loadFixture,
  loadFixtureRaw,
  parseReport,
  reparse,
} from './test-helpers/fixture-loader.js';
import { requireDefined } from './test-helpers/guards.js';

/** Rebuild a report with one case changed, without type assertions. */
function withCase(
  report: McpjamReport,
  checkId: string,
  change: Partial<Pick<McpjamCase, 'status' | 'skipReason' | 'pending' | 'error'>>,
): McpjamReport {
  return {
    ...report,
    groups: report.groups.map((group) => ({
      ...group,
      cases: group.cases.map((oneCase): McpjamCase =>
        oneCase.id === checkId ? { ...oneCase, ...change } : oneCase,
      ),
    })),
  };
}

/** Rebuild a report with one extra group holding a copy of an existing case. */
function withExtraCase(report: McpjamReport, fromId: string, extra: Partial<McpjamCase>) {
  const first = requireDefined(report.groups[0], 'first fixture group');
  const source = requireDefined(
    report.groups.flatMap((group) => group.cases).find((c) => c.id === fromId),
    `fixture case ${fromId}`,
  );
  return {
    ...report,
    groups: [...report.groups, { ...first, id: 'mcp-extra', cases: [{ ...source, ...extra }] }],
  };
}

const PROTOCOL_FIXTURE = 'protocol-2025-11-25-closed-port-7.2.0-2026-12-13.json';
const OAUTH_FIXTURE = 'oauth-dcr-headless-closed-port-7.2.0-2026-12-13.json';

// The test baselines are seeded from the closed-port captures: a run that
// reproduces its capture verdicts pass with zero divergences.
describe('compareRunToBaseline — seeded baselines match their own captures', () => {
  it('protocol unattended: the closed-port capture passes its baseline', () => {
    const outcome = compareRunToBaseline(
      loadFixture(PROTOCOL_FIXTURE),
      loadBaseline('protocol-2025-11-25-unattended.json'),
    );
    expect(outcome.divergences).toEqual([]);
    expect(outcome.pendingDivergences).toEqual([]);
    expect(outcome.verdict).toBe('pass');
  });

  it('oauth unattended: the closed-port headless DCR capture passes its baseline', () => {
    const outcome = compareRunToBaseline(
      loadFixture(OAUTH_FIXTURE),
      loadBaseline('oauth-preregistered-2025-11-25-unattended.json'),
    );
    expect(outcome.divergences).toEqual([]);
    expect(outcome.verdict).toBe('pass');
  });
});

describe('compareRunToBaseline — every check divergence class is a named, loud failure', () => {
  const report = loadFixture(PROTOCOL_FIXTURE);
  const baseline = loadBaseline('protocol-2025-11-25-unattended.json');

  it('a removed expected skip fails loudly as novel-check, naming the check', () => {
    const broken = cloneBaseline(baseline);
    delete broken.expected['ping'];
    const outcome = compareRunToBaseline(report, broken);
    expect(outcome.verdict).toBe('fail');
    expect(outcome.divergences).toEqual([
      expect.objectContaining({ kind: 'novel-check', checkId: 'ping' }),
    ]);
  });

  it('a baseline check absent from the run fails as missing-check', () => {
    const withPhantom = cloneBaseline(baseline);
    withPhantom.expected['phantom-check'] = { status: 'pass' };
    const outcome = compareRunToBaseline(report, withPhantom);
    expect(outcome.verdict).toBe('fail');
    expect(outcome.divergences).toEqual([
      expect.objectContaining({ kind: 'missing-check', checkId: 'phantom-check' }),
    ]);
  });

  it('an expected pass that failed reports unexpected-failure with the observed error', () => {
    const expectingPass = cloneBaseline(baseline);
    expectingPass.expected['server-initialize'] = { status: 'pass' };
    const outcome = compareRunToBaseline(report, expectingPass);
    expect(outcome.divergences).toEqual([
      expect.objectContaining({ kind: 'unexpected-failure', checkId: 'server-initialize' }),
    ]);
    expect(outcome.divergences[0]?.message).toContain('Failed to connect');
  });

  it('an expected skip that failed reports unexpected-failure (skips never mask failures)', () => {
    const expectingSkip = cloneBaseline(baseline);
    expectingSkip.expected['server-initialize'] = {
      status: 'skip',
      skipReason: 'could-not-run',
      reasonIncludes: 'irrelevant — the observed FAILURE outranks any skip-reason comparison',
    };
    const outcome = compareRunToBaseline(report, expectingSkip);
    expect(outcome.divergences).toEqual([
      expect.objectContaining({ kind: 'unexpected-failure', checkId: 'server-initialize' }),
    ]);
  });

  it('an expected failure whose error text moved reports failure-shape-mismatch', () => {
    const wrongShape = cloneBaseline(baseline);
    wrongShape.expected['server-initialize'] = {
      status: 'fail',
      errorIncludes: 'a fragment the real error does not contain',
    };
    const outcome = compareRunToBaseline(report, wrongShape);
    expect(outcome.divergences).toEqual([
      expect.objectContaining({ kind: 'failure-shape-mismatch', checkId: 'server-initialize' }),
    ]);
  });

  it('an expected failure that passed reports unexpected-pass (a healed check is loud)', () => {
    const healed = withCase(report, 'server-initialize', { status: 'passed' });
    const outcome = compareRunToBaseline(healed, baseline);
    expect(outcome.divergences).toEqual([
      expect.objectContaining({ kind: 'unexpected-pass', checkId: 'server-initialize' }),
    ]);
  });

  it('an expected failure that skipped reports new-skip', () => {
    const expectingFail = cloneBaseline(baseline);
    expectingFail.expected['ping'] = { status: 'fail', errorIncludes: 'anything' };
    const outcome = compareRunToBaseline(report, expectingFail);
    expect(outcome.divergences).toEqual([
      expect.objectContaining({ kind: 'new-skip', checkId: 'ping' }),
    ]);
  });

  it('an expected pass that skipped reports new-skip', () => {
    const expectingPass = cloneBaseline(baseline);
    expectingPass.expected['server-initialize'] = { status: 'pass' };
    const skipped = withCase(report, 'server-initialize', {
      status: 'skipped',
      skipReason: 'could-not-run',
    });
    const outcome = compareRunToBaseline(skipped, expectingPass);
    expect(outcome.divergences).toEqual([
      expect.objectContaining({ kind: 'new-skip', checkId: 'server-initialize' }),
    ]);
  });

  it('an expected skip that passed reports vanished-skip', () => {
    const outcome = compareRunToBaseline(withCase(report, 'ping', { status: 'passed' }), baseline);
    expect(outcome.divergences).toEqual([
      expect.objectContaining({ kind: 'vanished-skip', checkId: 'ping' }),
    ]);
  });

  it('an expected skip whose observed reason text lost the pinned fragment reports skip-reason-mismatch', () => {
    const rePinned = cloneBaseline(baseline);
    rePinned.expected['ping'] = {
      status: 'skip',
      skipReason: 'could-not-run',
      reasonIncludes: 'a fragment the observed skip reason never contains',
    };
    const outcome = compareRunToBaseline(report, rePinned);
    expect(outcome.verdict).toBe('fail');
    expect(outcome.divergences).toEqual([
      expect.objectContaining({ kind: 'skip-reason-mismatch', checkId: 'ping' }),
    ]);
  });

  it('an applicability skip observed as could-not-run reports skip-reason-mismatch naming both reasons', () => {
    const rePinned = cloneBaseline(baseline);
    rePinned.expected['ping'] = {
      status: 'skip',
      skipReason: 'not-applicable',
      reasonIncludes: 'Skipped because',
    };
    const outcome = compareRunToBaseline(report, rePinned);
    expect(outcome.verdict).toBe('fail');
    expect(outcome.divergences).toEqual([
      expect.objectContaining({ kind: 'skip-reason-mismatch', checkId: 'ping' }),
    ]);
    expect(outcome.divergences[0]?.message).toContain('not-applicable');
    expect(outcome.divergences[0]?.message).toContain('could-not-run');
  });

  it('a skip that carries no structured reason never matches a pinned reason', () => {
    const unreasoned = withCase(report, 'ping', { skipReason: undefined });
    const outcome = compareRunToBaseline(unreasoned, baseline);
    expect(outcome.divergences).toEqual([
      expect.objectContaining({ kind: 'skip-reason-mismatch', checkId: 'ping' }),
    ]);
  });

  it('a duplicated check id across groups is a duplicate-check divergence, never last-wins', () => {
    const outcome = compareRunToBaseline(
      withExtraCase(report, 'ping', { status: 'passed' }),
      baseline,
    );
    expect(outcome.verdict).toBe('fail');
    expect(outcome.divergences).toEqual([
      expect.objectContaining({ kind: 'duplicate-check', checkId: 'ping' }),
    ]);
  });

  it('a novel passed check named after a prototype member is novel-check, never silently matched', () => {
    const outcome = compareRunToBaseline(
      withExtraCase(report, 'ping', { id: 'toString', status: 'passed' }),
      baseline,
    );
    expect(outcome.verdict).toBe('fail');
    expect(outcome.divergences).toEqual([
      expect.objectContaining({ kind: 'novel-check', checkId: 'toString' }),
    ]);
  });

  it('multiple divergences are all reported, not first-only', () => {
    const doubly = cloneBaseline(baseline);
    delete doubly.expected['ping'];
    doubly.expected['phantom-check'] = { status: 'pass' };
    const outcome = compareRunToBaseline(report, doubly);
    expect(outcome.verdict).toBe('fail');
    const kinds = outcome.divergences.map((d) => d.kind);
    expect(kinds).toHaveLength(2);
    expect(kinds).toContain('missing-check');
    expect(kinds).toContain('novel-check');
  });
});

describe('compareRunToBaseline — the vendor outcome is pinned, never the verdict', () => {
  const oauthRaw = loadFixtureRaw(OAUTH_FIXTURE);
  const oauthBaseline = loadBaseline('oauth-preregistered-2025-11-25-unattended.json');

  /** The oauth capture with its failing first step passed: no failures, unrun checks remain. */
  function incompleteOauthRun(): McpjamReport {
    const incomplete = reparse({
      ...parseReport(oauthRaw),
      outcome: 'incomplete',
      incompleteReason: 'checks could not run',
    });
    return withCase(incomplete, 'request_without_token', { status: 'passed' });
  }

  it('an unexpected incomplete outcome fails as outcome-mismatch even when every check matches', () => {
    const expectingFailedOutcome = cloneBaseline(oauthBaseline);
    expectingFailedOutcome.expected['request_without_token'] = { status: 'pass' };
    const outcome = compareRunToBaseline(incompleteOauthRun(), expectingFailedOutcome);
    expect(outcome.verdict).toBe('fail');
    expect(outcome.divergences).toEqual([expect.objectContaining({ kind: 'outcome-mismatch' })]);
    expect(outcome.divergences[0]?.message).toContain('incomplete');
  });

  it('an expected incomplete outcome stays green while it holds', () => {
    const expectingIncomplete = cloneBaseline(oauthBaseline);
    expectingIncomplete.expected_outcome = 'incomplete';
    expectingIncomplete.expected['request_without_token'] = { status: 'pass' };
    const outcome = compareRunToBaseline(incompleteOauthRun(), expectingIncomplete);
    expect(outcome.divergences).toEqual([]);
    expect(outcome.verdict).toBe('pass');
  });

  it('a report without an outcome field is judged by the vendor rule: not passed reads as failed', () => {
    const report = reparse({ ...parseReport(oauthRaw), outcome: undefined });
    const outcome = compareRunToBaseline(report, oauthBaseline);
    expect(outcome.divergences).toEqual([]);
    expect(outcome.verdict).toBe('pass');
  });
});

describe('compareRunToBaseline — the conformance profile is pinned where one exists', () => {
  const protocolRaw = loadFixtureRaw(PROTOCOL_FIXTURE);
  const report = parseReport(protocolRaw);
  const baseline = loadBaseline('protocol-2025-11-25-unattended.json');

  it('a different profile version is a profile-mismatch that says to re-seed', () => {
    const profile = requireDefined(report.profile, 'fixture profile');
    const moved = reparse({ ...report, profile: { ...profile, profileVersion: '2027-01-01.1' } });
    const outcome = compareRunToBaseline(moved, baseline);
    expect(outcome.verdict).toBe('fail');
    expect(outcome.divergences).toEqual([expect.objectContaining({ kind: 'profile-mismatch' })]);
    expect(outcome.divergences[0]?.message).toContain('re-seed');
  });

  it('a different profile id is a profile-mismatch', () => {
    const profile = requireDefined(report.profile, 'fixture profile');
    const moved = reparse({ ...report, profile: { ...profile, profileId: 'mcp-tasks' } });
    const outcome = compareRunToBaseline(moved, baseline);
    expect(outcome.verdict).toBe('fail');
    expect(outcome.divergences).toEqual([expect.objectContaining({ kind: 'profile-mismatch' })]);
  });

  it('a different manifest digest under the same version is a profile-mismatch', () => {
    const pinned = cloneBaseline(baseline);
    const profile = requireDefined(pinned.profile ?? undefined, 'baseline profile');
    pinned.profile = { ...profile, manifestDigest: 'f'.repeat(64) };
    const outcome = compareRunToBaseline(report, pinned);
    expect(outcome.divergences).toEqual([expect.objectContaining({ kind: 'profile-mismatch' })]);
  });

  it('a profile arriving on a suite whose baseline expects none is a profile-mismatch', () => {
    const noProfile = cloneBaseline(baseline);
    noProfile.profile = null;
    const outcome = compareRunToBaseline(report, noProfile);
    expect(outcome.divergences).toEqual([expect.objectContaining({ kind: 'profile-mismatch' })]);
  });

  it('a profile vanishing from a suite whose baseline pins one is a profile-mismatch', () => {
    const outcome = compareRunToBaseline(reparse({ ...report, profile: undefined }), baseline);
    expect(outcome.divergences).toEqual([expect.objectContaining({ kind: 'profile-mismatch' })]);
  });
});

describe('compareRunToBaseline — drift on a check both sides mark pending is reported without failing', () => {
  const report = loadFixture(PROTOCOL_FIXTURE);
  const baseline = loadBaseline('protocol-2025-11-25-unattended.json');

  it('a check pending on both sides that newly fails is reported as pending drift and the verdict stays pass', () => {
    const drifted = withCase(report, 'meta-key-prefix-label-chars', {
      status: 'failed',
      skipReason: undefined,
    });
    const outcome = compareRunToBaseline(drifted, baseline);
    expect(outcome.verdict).toBe('pass');
    expect(outcome.divergences).toEqual([]);
    expect(outcome.pendingDivergences).toEqual([
      expect.objectContaining({
        kind: 'unexpected-failure',
        checkId: 'meta-key-prefix-label-chars',
      }),
    ]);
  });
});

describe('compareRunToBaseline — a pending mark on one side only is a hard failure', () => {
  const report = loadFixture(PROTOCOL_FIXTURE);
  const baseline = loadBaseline('protocol-2025-11-25-unattended.json');

  it('a novel check that arrives pending is a hard novel-check', () => {
    const outcome = compareRunToBaseline(
      withExtraCase(report, 'ping', { id: 'newly-pooled-check', pending: true }),
      baseline,
    );
    expect(outcome.verdict).toBe('fail');
    expect(outcome.divergences).toEqual([
      expect.objectContaining({ kind: 'novel-check', checkId: 'newly-pooled-check' }),
    ]);
    expect(outcome.pendingDivergences).toEqual([]);
  });

  it('a novel FAILED check marked pending does not pass (the OAuth capture)', () => {
    const oauthReport = loadFixture(OAUTH_FIXTURE);
    const outcome = compareRunToBaseline(
      withExtraCase(oauthReport, 'request_without_token', {
        id: 'novel-failing-check',
        pending: true,
      }),
      loadBaseline('oauth-preregistered-2025-11-25-unattended.json'),
    );
    expect(outcome.verdict).toBe('fail');
    expect(outcome.divergences).toEqual([
      expect.objectContaining({ kind: 'novel-check', checkId: 'novel-failing-check' }),
    ]);
    expect(outcome.divergences[0]?.message).toContain('failed, pending');
    expect(outcome.pendingDivergences).toEqual([]);
  });

  it('a baseline check marked pending that is absent from the run is a hard missing-check', () => {
    const withPendingPhantom = cloneBaseline(baseline);
    withPendingPhantom.expected['pending-phantom'] = { status: 'pass', pending: true };
    const outcome = compareRunToBaseline(report, withPendingPhantom);
    expect(outcome.verdict).toBe('fail');
    expect(outcome.divergences).toEqual([
      expect.objectContaining({ kind: 'missing-check', checkId: 'pending-phantom' }),
    ]);
    expect(outcome.pendingDivergences).toEqual([]);
  });

  it('a check the run scores but the baseline marks pending is a hard pending-mismatch', () => {
    const outcome = compareRunToBaseline(
      withCase(report, 'meta-key-prefix-label-chars', { pending: undefined }),
      baseline,
    );
    expect(outcome.verdict).toBe('fail');
    expect(outcome.divergences).toEqual([
      expect.objectContaining({ kind: 'pending-mismatch', checkId: 'meta-key-prefix-label-chars' }),
    ]);
  });

  it('a check the run marks pending but the baseline scores is a hard pending-mismatch', () => {
    const outcome = compareRunToBaseline(withCase(report, 'ping', { pending: true }), baseline);
    expect(outcome.verdict).toBe('fail');
    expect(outcome.divergences).toEqual([
      expect.objectContaining({ kind: 'pending-mismatch', checkId: 'ping' }),
    ]);
    expect(outcome.divergences[0]?.message).toContain('skipped (could-not-run)');
  });
});

/**
 * An expected failure whose text belongs to a third party (an identity
 * provider's hosted page, a network edge) is baselined as unpinned, with the
 * reason stated, never as silence.
 */
describe('an expected failure that pins no error text, with a stated reason', () => {
  const report = loadFixture(PROTOCOL_FIXTURE);
  const baseline = loadBaseline('protocol-2025-11-25-unattended.json');
  const REASON = "the failure text comes from the identity provider's hosted page, not the server";

  function withExpected(check: unknown): unknown {
    return { ...baseline, expected: { ...baseline.expected, 'server-initialize': check } };
  }

  it('the schema admits a pinned failure and an unpinned failure with a reason', () => {
    expect(
      baselineSchema.safeParse(withExpected({ status: 'fail', errorIncludes: 'Failed' })).success,
    ).toBe(true);
    expect(
      baselineSchema.safeParse(withExpected({ status: 'fail', errorUnpinned: REASON })).success,
    ).toBe(true);
  });

  it.each([
    ['both keys', { status: 'fail', errorIncludes: 'Failed', errorUnpinned: REASON }],
    ['neither key', { status: 'fail' }],
    ['a whitespace-only reason', { status: 'fail', errorUnpinned: '   ' }],
  ])('the schema refuses an expected failure with %s', (_label, check) => {
    expect(baselineSchema.safeParse(withExpected(check)).success).toBe(false);
  });

  it('an unpinned expected failure matches an observed failure whatever its text', () => {
    const unpinned = cloneBaseline(baseline);
    unpinned.expected['server-initialize'] = { status: 'fail', errorUnpinned: REASON };
    for (const error of ['Failed to connect to MCP server', 'Sign-in page returned 403']) {
      const outcome = compareRunToBaseline(
        withCase(report, 'server-initialize', { error }),
        unpinned,
      );
      expect(outcome.divergences).toEqual([]);
      expect(outcome.verdict).toBe('pass');
    }
  });

  it('an unpinned expected failure that passed is still unexpected-pass, giving the reason', () => {
    const unpinned = cloneBaseline(baseline);
    unpinned.expected['server-initialize'] = { status: 'fail', errorUnpinned: REASON };
    const healed = withCase(report, 'server-initialize', { status: 'passed' });
    const outcome = compareRunToBaseline(healed, unpinned);
    expect(outcome.divergences).toEqual([
      expect.objectContaining({ kind: 'unexpected-pass', checkId: 'server-initialize' }),
    ]);
    expect(outcome.divergences[0]?.message).toContain('expects a failure');
    expect(outcome.divergences[0]?.message).toContain(REASON);
  });

  it('an unpinned expected failure that skipped is still new-skip', () => {
    const unpinned = cloneBaseline(baseline);
    unpinned.expected['ping'] = { status: 'fail', errorUnpinned: REASON };
    const outcome = compareRunToBaseline(report, unpinned);
    expect(outcome.divergences).toEqual([
      expect.objectContaining({ kind: 'new-skip', checkId: 'ping' }),
    ]);
  });
});
