import { describe, expect, it } from 'vitest';

import {
  baselineFileName,
  loadBaselines,
  type BaselineRead,
} from '../../src/mcp-conformance/load-baselines.js';
import { cloneBaseline, loadBaseline } from './test-helpers/fixture-loader.js';

const VALID_PROTOCOL_BASELINE = JSON.stringify(loadBaseline('protocol-2025-11-25-unattended.json'));

/** The run name of the protocol suite at the revision before the current one. */
const PROTOCOL_PREVIOUS = 'protocol-2025-11-25';

/** Branch-free fake reader: behaviour is a lookup table keyed by file name. */
function readerOf(reads: Readonly<Record<string, BaselineRead>>) {
  return (fileName: string): BaselineRead => reads[fileName] ?? { kind: 'absent' };
}

describe('baselineFileName — the run name and mode, oauth carrying its registration strategy', () => {
  it('names each run by suite, pinned revision and mode', () => {
    expect(baselineFileName({ suite: 'oauth', protocolVersion: '2025-11-25' }, 'unattended')).toBe(
      'oauth-preregistered-2025-11-25-unattended.json',
    );
    expect(baselineFileName({ suite: 'oauth', protocolVersion: '2025-11-25' }, 'attended')).toBe(
      'oauth-dcr-2025-11-25-attended.json',
    );
    expect(
      baselineFileName({ suite: 'protocol', protocolVersion: '2026-07-28' }, 'unattended'),
    ).toBe('protocol-2026-07-28-unattended.json');
    expect(baselineFileName({ suite: 'apps', protocolVersion: null }, 'attended')).toBe(
      'apps-attended.json',
    );
  });
});

describe('loadBaselines — absent, invalid, and loaded are never conflated', () => {
  it('a valid baseline file loads', () => {
    const outcomes = loadBaselines({
      reader: readerOf({
        'protocol-2025-11-25-unattended.json': { kind: 'ok', content: VALID_PROTOCOL_BASELINE },
      }),
      suites: ['protocol'],
      mode: 'unattended',
    });
    expect(outcomes[PROTOCOL_PREVIOUS]?.kind).toBe('loaded');
  });

  it('an absent file yields no entry (the verdict-less state)', () => {
    const outcomes = loadBaselines({
      reader: readerOf({}),
      suites: ['protocol', 'oauth'],
      mode: 'unattended',
    });
    expect(outcomes).toEqual({});
  });

  it('the protocol suite loads one baseline per revision it runs at', () => {
    const latest = JSON.stringify(loadBaseline('protocol-2026-07-28-unattended.json'));
    const outcomes = loadBaselines({
      reader: readerOf({
        'protocol-2026-07-28-unattended.json': { kind: 'ok', content: latest },
        'protocol-2025-11-25-unattended.json': { kind: 'ok', content: VALID_PROTOCOL_BASELINE },
      }),
      suites: ['protocol'],
      mode: 'unattended',
    });
    expect(outcomes['protocol-2026-07-28']?.kind).toBe('loaded');
    expect(outcomes[PROTOCOL_PREVIOUS]?.kind).toBe('loaded');
  });

  it('the oauth suite loads one baseline per revision it runs at, each from its own file', () => {
    const latest = loadBaseline('oauth-preregistered-2026-07-28-unattended.json');
    const previous = loadBaseline('oauth-preregistered-2025-11-25-unattended.json');
    const outcomes = loadBaselines({
      reader: readerOf({
        'oauth-preregistered-2026-07-28-unattended.json': {
          kind: 'ok',
          content: JSON.stringify(latest),
        },
        'oauth-preregistered-2025-11-25-unattended.json': {
          kind: 'ok',
          content: JSON.stringify(previous),
        },
      }),
      suites: ['oauth'],
      mode: 'unattended',
    });
    expect(outcomes['oauth-2026-07-28']).toEqual({ kind: 'loaded', baseline: latest });
    expect(outcomes['oauth-2025-11-25']).toEqual({ kind: 'loaded', baseline: previous });
  });

  it('a baseline declaring another protocol revision is invalid, never trusted', () => {
    const outcomes = loadBaselines({
      reader: readerOf({
        'protocol-2026-07-28-unattended.json': { kind: 'ok', content: VALID_PROTOCOL_BASELINE },
      }),
      suites: ['protocol'],
      mode: 'unattended',
    });
    const latest = outcomes['protocol-2026-07-28'];
    expect(latest?.kind).toBe('invalid');
    expect(latest?.kind === 'invalid' && latest.reason).toContain('protocol 2025-11-25');
    expect(latest?.kind === 'invalid' && latest.reason).toContain('mislabelled or copied');
  });

  it('malformed JSON is invalid with the syntax cause, never a crash and never absent', () => {
    const outcomes = loadBaselines({
      reader: readerOf({
        'protocol-2025-11-25-unattended.json': { kind: 'ok', content: '{ not json' },
      }),
      suites: ['protocol'],
      mode: 'unattended',
    });
    expect(outcomes[PROTOCOL_PREVIOUS]?.kind).toBe('invalid');
    expect(
      outcomes[PROTOCOL_PREVIOUS]?.kind === 'invalid' && outcomes[PROTOCOL_PREVIOUS].reason,
    ).toContain('not valid JSON');
  });

  it('a schema-rejected baseline is invalid with the zod cause preserved', () => {
    const outcomes = loadBaselines({
      reader: readerOf({
        'protocol-2025-11-25-unattended.json': {
          kind: 'ok',
          content: '{"schema_version":"9.9.9"}',
        },
      }),
      suites: ['protocol'],
      mode: 'unattended',
    });
    expect(outcomes[PROTOCOL_PREVIOUS]?.kind).toBe('invalid');
    expect(
      outcomes[PROTOCOL_PREVIOUS]?.kind === 'invalid' && outcomes[PROTOCOL_PREVIOUS].reason,
    ).toContain('failed validation');
  });

  it('a baseline in the 1.0.0 format, without an expected outcome or profile pin, is invalid until re-seeded', () => {
    const previousFormat = JSON.stringify({
      schema_version: '1.0.0',
      suite: 'protocol',
      mode: 'unattended',
      seeded: { date: '2026-07-28', mcpjam_version: '3.15.2' },
      expected: { ping: { status: 'pass' } },
    });
    const outcomes = loadBaselines({
      reader: readerOf({
        'protocol-2025-11-25-unattended.json': { kind: 'ok', content: previousFormat },
      }),
      suites: ['protocol'],
      mode: 'unattended',
    });
    expect(outcomes[PROTOCOL_PREVIOUS]?.kind).toBe('invalid');
    expect(
      outcomes[PROTOCOL_PREVIOUS]?.kind === 'invalid' && outcomes[PROTOCOL_PREVIOUS].reason,
    ).toContain('schema_version');
  });

  it('a skip expectation without its structured skip reason is invalid', () => {
    const unreasoned = cloneBaseline(loadBaseline('protocol-2025-11-25-unattended.json'));
    const withoutReason = JSON.stringify({
      ...unreasoned,
      expected: { ping: { status: 'skip', reasonIncludes: 'Skipped because' } },
    });
    const outcomes = loadBaselines({
      reader: readerOf({
        'protocol-2025-11-25-unattended.json': { kind: 'ok', content: withoutReason },
      }),
      suites: ['protocol'],
      mode: 'unattended',
    });
    expect(outcomes[PROTOCOL_PREVIOUS]?.kind).toBe('invalid');
  });

  it('an empty expectation set is invalid — a zero-check baseline has no verdict semantics', () => {
    const empty = cloneBaseline(loadBaseline('protocol-2025-11-25-unattended.json'));
    empty.expected = {};
    const outcomes = loadBaselines({
      reader: readerOf({
        'protocol-2025-11-25-unattended.json': { kind: 'ok', content: JSON.stringify(empty) },
      }),
      suites: ['protocol'],
      mode: 'unattended',
    });
    expect(outcomes[PROTOCOL_PREVIOUS]?.kind).toBe('invalid');
    expect(
      outcomes[PROTOCOL_PREVIOUS]?.kind === 'invalid' && outcomes[PROTOCOL_PREVIOUS].reason,
    ).toContain('at least one expected check');
  });

  it('a mislabelled baseline (self-declared suite differs) is invalid, never trusted', () => {
    const outcomes = loadBaselines({
      reader: readerOf({
        'apps-unattended.json': { kind: 'ok', content: VALID_PROTOCOL_BASELINE },
      }),
      suites: ['apps'],
      mode: 'unattended',
    });
    expect(outcomes.apps?.kind).toBe('invalid');
    expect(outcomes.apps?.kind === 'invalid' && outcomes.apps.reason).toContain(
      'declares suite "protocol"',
    );
    expect(outcomes.apps?.kind === 'invalid' && outcomes.apps.reason).toContain(
      'mislabelled or copied',
    );
  });

  it('a mode-mismatched baseline is invalid with both identities named', () => {
    const outcomes = loadBaselines({
      reader: readerOf({
        'protocol-2025-11-25-attended.json': { kind: 'ok', content: VALID_PROTOCOL_BASELINE },
      }),
      suites: ['protocol'],
      mode: 'attended',
    });
    expect(outcomes[PROTOCOL_PREVIOUS]?.kind).toBe('invalid');
    expect(
      outcomes[PROTOCOL_PREVIOUS]?.kind === 'invalid' && outcomes[PROTOCOL_PREVIOUS].reason,
    ).toContain('mode "unattended"');
    expect(
      outcomes[PROTOCOL_PREVIOUS]?.kind === 'invalid' && outcomes[PROTOCOL_PREVIOUS].reason,
    ).toContain('loaded for suite "protocol" / protocol 2025-11-25 / mode "attended"');
  });

  it('a non-absent read error is invalid with the read cause, never silently dropped', () => {
    const outcomes = loadBaselines({
      reader: readerOf({
        'protocol-2025-11-25-unattended.json': {
          kind: 'error',
          message: 'EACCES: permission denied',
        },
      }),
      suites: ['protocol'],
      mode: 'unattended',
    });
    expect(outcomes[PROTOCOL_PREVIOUS]?.kind).toBe('invalid');
    expect(
      outcomes[PROTOCOL_PREVIOUS]?.kind === 'invalid' && outcomes[PROTOCOL_PREVIOUS].reason,
    ).toContain('EACCES');
  });
});

describe('whitespace failure fragments are rejected (MCP-189 round 4)', () => {
  it('rejects an expected failure whose errorIncludes is only whitespace', () => {
    // `observed.error.includes(" ")` matches nearly any message, so a
    // whitespace fragment pins no failure shape at all.
    const baseline = cloneBaseline(loadBaseline('protocol-2025-11-25-unattended.json'));
    const withWhitespace = {
      ...baseline,
      expected: { ...baseline.expected, 'some-check': { status: 'fail', errorIncludes: '   ' } },
    };

    const outcome = loadBaselines({
      reader: () => ({ kind: 'ok', content: JSON.stringify(withWhitespace) }),
      suites: ['protocol'],
      mode: 'unattended',
    });

    expect(outcome[PROTOCOL_PREVIOUS]?.kind).toBe('invalid');
  });
});
