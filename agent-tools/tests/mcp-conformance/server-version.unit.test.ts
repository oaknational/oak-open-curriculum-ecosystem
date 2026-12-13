/**
 * The server version a run measures: read from the target's `x-app-version`
 * header, recorded in the run report and the baseline, and compared at
 * verdict. Every request here is a fake injected as an argument.
 */
import { describe, expect, it } from 'vitest';

import { runMcpConformance } from '../../src/mcp-conformance/report.js';
import { UNATTENDED_SUITES } from '../../src/mcp-conformance/runner.js';
import {
  readServerVersion,
  serverVersionFromResponse,
} from '../../src/mcp-conformance/server-version.js';
import {
  fakeIo,
  LATEST,
  OAUTH,
  OAUTH_LATEST,
  outcomeOf,
  PROTOCOL,
  reasonsOf,
  TARGET,
  UNATTENDED_BASELINES,
  OAUTH_CLIENT_ID,
} from './test-helpers/conformance-fakes.js';

describe('serverVersionFromResponse', () => {
  it.each([401, 405, 406, 200])(
    'an HTTP %i response carrying the header gives its version',
    (status) => {
      expect(serverVersionFromResponse({ status, header: ' 1.210.9 ' })).toEqual({
        kind: 'read',
        version: '1.210.9',
      });
    },
  );

  it.each([
    ['absent', null],
    ['blank', '  '],
  ])(
    'a response whose header is %s gives no version, and says which status came back',
    (_label, header) => {
      const read = serverVersionFromResponse({ status: 401, header });
      expect(read.kind).toBe('unavailable');
      expect(read.kind === 'unavailable' && read.reason).toContain('HTTP 401');
      expect(read.kind === 'unavailable' && read.reason).toContain('x-app-version');
    },
  );

  it('a redirect gives no version even when it carries the header, since it answers for another URL', () => {
    const read = serverVersionFromResponse({ status: 307, header: '1.210.9' });
    expect(read.kind).toBe('unavailable');
    expect(read.kind === 'unavailable' && read.reason).toContain('redirect');
  });
});

describe('readServerVersion', () => {
  it('a failed request names its cause, which Node keeps behind "fetch failed"', async () => {
    const read = await readServerVersion(TARGET, () =>
      Promise.reject(new Error('fetch failed', { cause: new Error('bad port') })),
    );
    expect(read).toEqual({
      kind: 'unavailable',
      reason: 'the HEAD request to the target failed: fetch failed (bad port)',
    });
  });

  it('a request that gets no response gives no version, naming the failure', async () => {
    const read = await readServerVersion(TARGET, () =>
      Promise.reject(new Error('connect ECONNREFUSED')),
    );
    expect(read).toEqual({
      kind: 'unavailable',
      reason: 'the HEAD request to the target failed: connect ECONNREFUSED',
    });
  });
});

describe('runMcpConformance — the server version', () => {
  const verdictInput = {
    target: TARGET,
    operation: 'verdict' as const,
    mode: 'unattended' as const,
    oauthClientId: OAUTH_CLIENT_ID,
    suites: UNATTENDED_SUITES,
    baselines: UNATTENDED_BASELINES,
  };
  const seedInput = { ...verdictInput, operation: 'seed' as const, baselines: {} };

  it('a verdict with a missing baseline sends no request: no version read, no vendor run', async () => {
    const io = fakeIo();
    const { report, exitCode } = await runMcpConformance(io, {
      ...verdictInput,
      baselines: { [PROTOCOL]: UNATTENDED_BASELINES[PROTOCOL] },
    });
    expect(exitCode).toBe(1);
    expect(io.versionReads).toEqual([]);
    expect(io.spawned).toEqual([]);
    expect(report.serverVersion).toBeUndefined();
  });

  it('a seed records the version it read once, before the runs, in the run report', async () => {
    const io = fakeIo({ serverVersion: { kind: 'read', version: '1.210.9' } });
    const { report, exitCode } = await runMcpConformance(io, seedInput);
    expect(exitCode).toBe(0);
    expect(io.versionReads).toEqual([TARGET]);
    expect(report.serverVersion).toEqual({ kind: 'read', version: '1.210.9' });
  });

  it.each([
    ['verdict', verdictInput],
    ['seed', seedInput],
  ])(
    'a %s whose version cannot be read starts no vendor run and fails every run, saying why',
    async (_operation, input) => {
      const io = fakeIo({
        serverVersion: { kind: 'unavailable', reason: 'no x-app-version header' },
      });
      const { report, exitCode } = await runMcpConformance(io, input);
      expect(exitCode).toBe(1);
      expect(io.spawned).toEqual([]);
      expect(report.serverVersion).toEqual({
        kind: 'unavailable',
        reason: 'no x-app-version header',
      });
      expect(report.suites).toHaveLength(4);
      for (const outcome of report.suites) {
        expect(outcome.verdict).toBe('fail');
        expect(reasonsOf(outcome)).toContain('the server version could not be read');
        expect(reasonsOf(outcome)).toContain('no x-app-version header');
      }
    },
  );

  it('a verdict at the baseline server version carries no drift', async () => {
    const { report } = await runMcpConformance(fakeIo(), verdictInput);
    expect(report.verdict).toBe('pass');
    expect(report.suites.map((outcome) => outcome.serverVersionDrift)).toEqual([
      undefined,
      undefined,
      undefined,
      undefined,
    ]);
  });

  it('a verdict against another server version names the drift on every run, and the checks decide the verdict', async () => {
    const io = fakeIo({ serverVersion: { kind: 'read', version: '1.210.9' } });
    const { report, exitCode } = await runMcpConformance(io, verdictInput);
    expect(exitCode).toBe(0);
    for (const name of [LATEST, PROTOCOL, OAUTH_LATEST, OAUTH]) {
      const drift = outcomeOf(report, name)?.serverVersionDrift;
      expect(drift?.seeded).toBe('0.0.0-test');
      expect(drift?.observed).toBe('1.210.9');
      expect(drift?.message).toContain('0.0.0-test');
      expect(drift?.message).toContain('1.210.9');
    }
  });
});
