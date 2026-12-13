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
} from './test-helpers/conformance-fakes.js';
import { cloneBaseline, loadBaseline } from './test-helpers/fixture-loader.js';

describe('runMcpConformance — the oauth suite at both pinned revisions', () => {
  const verdictInput = {
    target: TARGET,
    operation: 'verdict' as const,
    mode: 'unattended' as const,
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
          `oauth conformance --url ${TARGET} --protocol-version ${revision} --registration dcr --auth-mode headless --reporter json-summary`,
      ),
    );
  });

  it('each oauth run is judged against its own baseline', async () => {
    // Only the 2026-07-28 baseline expects the initial request to pass, so
    // only the 2026-07-28 run diverges; the 2025-11-25 run, judged against
    // its own baseline, still passes.
    const latestBaseline = cloneBaseline(loadBaseline('oauth-dcr-2026-07-28-unattended.json'));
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
