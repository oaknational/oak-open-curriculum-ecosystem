/**
 * The oauth suite runs at both pinned MCP protocol revisions, 2026-07-28 and
 * then 2025-11-25, each run with its own argv, raw report and baseline.
 */
import { ok } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { runMcpConformance } from '../../src/mcp-conformance/report.js';
import { UNATTENDED_SUITES } from '../../src/mcp-conformance/runner.js';
import {
  fakeIo,
  OAUTH,
  OAUTH_LATEST,
  outcomeOf,
  reasonsOf,
  TARGET,
  UNATTENDED_BASELINES,
  OAUTH_CLIENT_ID,
  OAUTH_LATEST_RAW,
  OAUTH_RAW,
} from './test-helpers/conformance-fakes.js';
import { cloneBaseline, loadBaseline } from './test-helpers/fixture-loader.js';

describe('runMcpConformance — the oauth suite at both pinned revisions', () => {
  const verdictInput = {
    target: TARGET,
    operation: 'verdict' as const,
    mode: 'unattended' as const,
    oauthClientId: OAUTH_CLIENT_ID,
    suites: UNATTENDED_SUITES,
    baselines: UNATTENDED_BASELINES,
  };

  it('the oauth suite runs at 2026-07-28 and then at 2025-11-25, each with its own pinned argv', async () => {
    const io = fakeIo();
    await runMcpConformance(io, verdictInput);
    const oauthRuns = io.spawned.filter((argv) => argv.startsWith('oauth '));
    expect(oauthRuns).toEqual(
      ['2026-07-28', '2025-11-25'].map(
        (revision) =>
          `oauth conformance --url ${TARGET} --protocol-version ${revision} --registration preregistered --client-id ${OAUTH_CLIENT_ID} --auth-mode headless --reporter json-summary`,
      ),
    );
  });

  it('each oauth run is judged against its own baseline', async () => {
    // Only the 2026-07-28 baseline expects the initial request to pass, so
    // only the 2026-07-28 run diverges; the 2025-11-25 run, judged against
    // its own baseline, still passes.
    const latestBaseline = cloneBaseline(
      loadBaseline('oauth-preregistered-2026-07-28-unattended.json'),
    );
    const { report, exitCode } = await runMcpConformance(fakeIo(), {
      ...verdictInput,
      baselines: {
        ...UNATTENDED_BASELINES,
        [OAUTH_LATEST]: {
          kind: 'loaded',
          baseline: {
            ...latestBaseline,
            expected: { ...latestBaseline.expected, request_without_token: { status: 'pass' } },
          },
        },
      },
    });
    expect(exitCode).toBe(1);
    const latest = outcomeOf(report, OAUTH_LATEST);
    expect(latest?.verdict).toBe('fail');
    expect(
      latest?.divergences.some(
        (divergence) => 'checkId' in divergence && divergence.checkId === 'request_without_token',
      ),
    ).toBe(true);
    expect(outcomeOf(report, OAUTH)?.verdict).toBe('pass');
  });

  it.each([
    [OAUTH_LATEST, OAUTH],
    [OAUTH, OAUTH_LATEST],
  ])('a failure of the %s run does not hide the result of the %s run', async (failing, other) => {
    const io = fakeIo({
      runResults: { [failing]: ok({ exitCode: 2, stdout: '', stderr: 'usage: mcpjam …' }) },
    });
    const { report, exitCode } = await runMcpConformance(io, verdictInput);
    expect(exitCode).toBe(1);
    expect(outcomeOf(report, failing)?.verdict).toBe('fail');
    expect(reasonsOf(outcomeOf(report, failing))).toContain('exited operationally (exit 2)');
    const otherOutcome = outcomeOf(report, other);
    expect(otherOutcome?.verdict).toBe('pass');
    expect(otherOutcome?.failureReasons).toEqual([]);
  });
});

describe('runMcpConformance — the unattended oauth runs use a pre-registered client', () => {
  const unattendedInput = {
    target: TARGET,
    operation: 'verdict' as const,
    mode: 'unattended' as const,
    suites: UNATTENDED_SUITES,
    baselines: UNATTENDED_BASELINES,
  };

  it.each([
    ['verdict', 'no client id', undefined],
    ['verdict', 'a blank client id', '  '],
    ['seed', 'no client id', undefined],
  ] as const)(
    'a %s of a plan with oauth and %s fails before the version read and starts nothing',
    async (operation, _label, oauthClientId) => {
      const io = fakeIo();
      const { report, exitCode } = await runMcpConformance(io, {
        ...unattendedInput,
        operation,
        ...(oauthClientId === undefined ? {} : { oauthClientId }),
      });
      expect(exitCode).toBe(1);
      expect(io.versionReads).toEqual([]);
      expect(io.spawned).toEqual([]);
      expect(report.suites).toHaveLength(4);
      for (const outcome of report.suites) {
        expect(outcome.verdict).toBe('fail');
        expect(reasonsOf(outcome)).toContain('--oauth-client-id');
      }
    },
  );

  it('a plan without oauth needs no client id', async () => {
    const io = fakeIo();
    const { report } = await runMcpConformance(io, { ...unattendedInput, suites: ['protocol'] });
    expect(report.verdict).toBe('pass');
    expect(io.versionReads).toEqual([TARGET]);
  });

  it('the client id the vendor writes into its raw report reaches no field of the run report', async () => {
    // The vendor's authorise URL and credentials log carry the client id.
    const withId = (raw: string) => raw.replace('No response', `No response ${OAUTH_CLIENT_ID}`);
    const io = fakeIo({
      runResults: {
        [OAUTH]: ok({ exitCode: 1, stdout: withId(OAUTH_RAW), stderr: '' }),
        [OAUTH_LATEST]: ok({ exitCode: 1, stdout: withId(OAUTH_LATEST_RAW), stderr: '' }),
      },
    });
    const { report } = await runMcpConformance(io, {
      ...unattendedInput,
      oauthClientId: OAUTH_CLIENT_ID,
    });
    expect(io.retained.get(OAUTH)).toContain(OAUTH_CLIENT_ID);
    expect(report.verdict).toBe('pass');
    expect(JSON.stringify(report)).not.toContain(OAUTH_CLIENT_ID);
  });
});
