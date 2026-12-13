/**
 * The run plan and the vendor argv each run composes: the source's
 * `planRuns` and `composeSuiteArgs`, read through their return values.
 */
import { describe, expect, it } from 'vitest';

import { composeSuiteArgs, planRuns } from '../../src/mcp-conformance/runner.js';

/** The closed localhost port the fixtures were captured against. */
const TARGET = 'http://127.0.0.1:9/mcp';

describe('composeSuiteArgs — reproducible lockfile-run invocations', () => {
  it('the protocol suite is planned once at each of the latest two MCP protocol revisions', () => {
    expect(planRuns(['protocol'])).toEqual([
      { suite: 'protocol', protocolVersion: '2026-07-28' },
      { suite: 'protocol', protocolVersion: '2025-11-25' },
    ]);
  });

  it.each(['2026-07-28', '2025-11-25'] as const)(
    'the protocol run at %s pins that revision',
    (protocolVersion) => {
      expect(
        composeSuiteArgs({
          run: { suite: 'protocol', protocolVersion },
          mode: 'unattended',
          target: TARGET,
        }),
      ).toEqual([
        'protocol',
        'conformance',
        '--url',
        TARGET,
        '--protocol-version',
        protocolVersion,
        '--reporter',
        'json-summary',
      ]);
    },
  );

  it('unattended oauth pins headless DCR at spec 2025-11-25', () => {
    expect(
      composeSuiteArgs({
        run: { suite: 'oauth', protocolVersion: '2025-11-25' },
        mode: 'unattended',
        target: TARGET,
      }),
    ).toEqual([
      'oauth',
      'conformance',
      '--url',
      TARGET,
      '--protocol-version',
      '2025-11-25',
      '--registration',
      'dcr',
      '--auth-mode',
      'headless',
      '--reporter',
      'json-summary',
    ]);
  });

  it('attended oauth is interactive DCR at spec 2025-11-25, with no flag the vendor ignores', () => {
    expect(
      composeSuiteArgs({
        run: { suite: 'oauth', protocolVersion: '2025-11-25' },
        mode: 'attended',
        target: TARGET,
      }),
    ).toEqual([
      'oauth',
      'conformance',
      '--url',
      TARGET,
      '--protocol-version',
      '2025-11-25',
      '--registration',
      'dcr',
      '--auth-mode',
      'interactive',
      '--reporter',
      'json-summary',
    ]);
  });

  it('credentialed suites pass the credentials file through', () => {
    expect(
      composeSuiteArgs({
        run: { suite: 'apps', protocolVersion: null },
        mode: 'attended',
        target: TARGET,
        credentialsFile: 'tmp/creds.json',
      }),
    ).toEqual([
      'apps',
      'conformance',
      '--url',
      TARGET,
      '--credentials-file',
      'tmp/creds.json',
      '--reporter',
      'json-summary',
    ]);
  });
});
