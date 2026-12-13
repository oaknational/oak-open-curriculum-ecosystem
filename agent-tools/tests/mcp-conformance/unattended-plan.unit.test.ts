/**
 * The default unattended plan is the protocol suite at both pinned revisions:
 * one version read and two vendor runs, no OAuth run and no client id. The
 * oauth suite runs headless only when asked for, and with no baseline for it
 * the verdict fails closed before any request.
 */
import { describe, expect, it } from 'vitest';

import { runMcpConformance } from '../../src/mcp-conformance/report.js';
import { runName, UNATTENDED_SUITES } from '../../src/mcp-conformance/runner.js';
import {
  fakeIo,
  LATEST,
  OAUTH,
  OAUTH_CLIENT_ID,
  OAUTH_LATEST,
  PROTOCOL,
  reasonsOf,
  TARGET,
  UNATTENDED_BASELINES,
} from './test-helpers/conformance-fakes.js';

describe('runMcpConformance — the default unattended plan', () => {
  it('reads the version once and runs the protocol suite at 2026-07-28 and 2025-11-25, with no oauth run and no client id', async () => {
    const io = fakeIo();
    const { report, exitCode } = await runMcpConformance(io, {
      target: TARGET,
      operation: 'verdict',
      mode: 'unattended',
      suites: UNATTENDED_SUITES,
      baselines: {
        [LATEST]: UNATTENDED_BASELINES[LATEST],
        [PROTOCOL]: UNATTENDED_BASELINES[PROTOCOL],
      },
    });
    expect(exitCode).toBe(0);
    expect(io.versionReads).toEqual([TARGET]);
    expect(io.spawned).toHaveLength(2);
    expect(io.spawned.every((argv) => argv.startsWith('protocol conformance '))).toBe(true);
    expect(report.suites.map((outcome) => runName(outcome))).toEqual([LATEST, PROTOCOL]);
  });
});

describe('runMcpConformance — unattended oauth, asked for, with no baseline', () => {
  it('fails closed before the version read and starts nothing, naming --seed', async () => {
    const io = fakeIo();
    const { report, exitCode } = await runMcpConformance(io, {
      target: TARGET,
      operation: 'verdict',
      mode: 'unattended',
      suites: ['oauth'],
      baselines: {},
      oauthClientId: OAUTH_CLIENT_ID,
    });
    expect(exitCode).toBe(1);
    expect(io.versionReads).toEqual([]);
    expect(io.spawned).toEqual([]);
    expect(report.suites.map((outcome) => runName(outcome))).toEqual([OAUTH_LATEST, OAUTH]);
    for (const outcome of report.suites) {
      expect(reasonsOf(outcome)).toContain('--seed');
    }
  });
});
