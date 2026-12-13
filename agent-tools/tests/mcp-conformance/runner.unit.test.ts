/**
 * The run plan and the vendor argv each run composes: the source's
 * `planRuns` and `composeSuiteArgs`, read through their return values.
 */
import { err, ok } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { composeSuiteArgs, planRuns, UNATTENDED_SUITES } from '../../src/mcp-conformance/runner.js';

/** The closed localhost port the fixtures were captured against. */
const TARGET = 'http://127.0.0.1:9/mcp';

describe('the default unattended plan', () => {
  it('is the protocol suite at both revisions and nothing else', () => {
    expect(planRuns(UNATTENDED_SUITES)).toEqual([
      { suite: 'protocol', protocolVersion: '2026-07-28' },
      { suite: 'protocol', protocolVersion: '2025-11-25' },
    ]);
  });
});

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
      ).toEqual(
        ok([
          'protocol',
          'conformance',
          '--url',
          TARGET,
          '--protocol-version',
          protocolVersion,
          '--reporter',
          'json-summary',
        ]),
      );
    },
  );

  it('the oauth suite is planned once at each of the latest two MCP protocol revisions, latest first', () => {
    expect(planRuns(['oauth'])).toEqual([
      { suite: 'oauth', protocolVersion: '2026-07-28' },
      { suite: 'oauth', protocolVersion: '2025-11-25' },
    ]);
  });

  it.each(['2026-07-28', '2025-11-25'] as const)(
    'unattended oauth is headless with the pre-registered client at spec %s, registering nothing',
    (protocolVersion) => {
      expect(
        composeSuiteArgs({
          run: { suite: 'oauth', protocolVersion },
          mode: 'unattended',
          target: TARGET,
          oauthClientId: 'test-preregistered-client',
        }),
      ).toEqual(
        ok([
          'oauth',
          'conformance',
          '--url',
          TARGET,
          '--protocol-version',
          protocolVersion,
          '--registration',
          'preregistered',
          '--client-id',
          'test-preregistered-client',
          '--auth-mode',
          'headless',
          '--reporter',
          'json-summary',
        ]),
      );
    },
  );

  it.each(['2026-07-28', '2025-11-25'] as const)(
    'attended oauth is interactive DCR at spec %s, with no flag the vendor ignores',
    (protocolVersion) => {
      expect(
        composeSuiteArgs({
          run: { suite: 'oauth', protocolVersion },
          mode: 'attended',
          target: TARGET,
        }),
      ).toEqual(
        ok([
          'oauth',
          'conformance',
          '--url',
          TARGET,
          '--protocol-version',
          protocolVersion,
          '--registration',
          'dcr',
          '--auth-mode',
          'interactive',
          '--reporter',
          'json-summary',
        ]),
      );
    },
  );

  it('credentialed suites pass the credentials file through', () => {
    expect(
      composeSuiteArgs({
        run: { suite: 'apps', protocolVersion: null },
        mode: 'attended',
        target: TARGET,
        credentialsFile: 'tmp/creds.json',
      }),
    ).toEqual(
      ok([
        'apps',
        'conformance',
        '--url',
        TARGET,
        '--credentials-file',
        'tmp/creds.json',
        '--reporter',
        'json-summary',
      ]),
    );
  });

  it.each([
    ['no client id', undefined],
    ['a blank client id', '  '],
  ] as const)(
    'an unattended oauth run with %s composes no argv: --registration preregistered never goes without --client-id',
    (_label, oauthClientId) => {
      expect(
        composeSuiteArgs({
          run: { suite: 'oauth', protocolVersion: '2025-11-25' },
          mode: 'unattended',
          target: TARGET,
          ...(oauthClientId === undefined ? {} : { oauthClientId }),
        }),
      ).toEqual(
        err(
          new Error(
            'an unattended oauth run uses a pre-registered OAuth client and needs --oauth-client-id <id>',
          ),
        ),
      );
    },
  );

  it('the client id reaches the vendor trimmed', () => {
    const args = composeSuiteArgs({
      run: { suite: 'oauth', protocolVersion: '2025-11-25' },
      mode: 'unattended',
      target: TARGET,
      oauthClientId: '  test-preregistered-client\t',
    });
    expect(args).toEqual(ok(expect.arrayContaining(['--client-id', 'test-preregistered-client'])));
    expect(JSON.stringify(args)).not.toContain('  test-preregistered-client');
  });
});
