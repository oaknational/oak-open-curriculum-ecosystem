import { describe, expect, it } from 'vitest';

import { mcpjamReportSchema } from '../../src/mcp-conformance/report-schema.js';
import { requireDefined } from './test-helpers/guards.js';
import {
  loadFixture,
  loadFixtureRaw,
  parseReport,
  reparse,
} from './test-helpers/fixture-loader.js';

const PROTOCOL_RAW = loadFixtureRaw('protocol-closed-port-7.2.0-2026-12-13.json');
const OAUTH_RAW = loadFixtureRaw('oauth-dcr-headless-closed-port-7.2.0-2026-12-13.json');

const PROTOCOL = parseReport(PROTOCOL_RAW);

function refused(value: unknown): boolean {
  return !mcpjamReportSchema.safeParse(value).success;
}

/** The protocol report with one field set on its first case. */
function withFirstCaseField(key: string, value: string) {
  const group = requireDefined(PROTOCOL.groups[0], 'first group');
  const first = requireDefined(group.cases[0], 'first case');
  return {
    ...PROTOCOL,
    groups: [{ ...group, cases: [{ ...first, [key]: value }, ...group.cases.slice(1)] }],
  };
}

describe('the json-summary report schema admits every field mcpjam 7.2.0 writes', () => {
  it('a 7.2.0 protocol report parses with its outcome, score, profile, skip reasons and pending marks', () => {
    const report = loadFixture('protocol-closed-port-7.2.0-2026-12-13.json');
    expect(report.outcome).toBe('failed');
    expect(report.score?.couldNotRun).toBe(31);
    expect(report.profile?.profileId).toBe('mcp-protocol');
    const cases = report.groups.flatMap((group) => group.cases);
    expect(cases.find((c) => c.id === 'ping')?.skipReason).toBe('could-not-run');
    expect(cases.filter((c) => c.pending === true)).toHaveLength(10);
  });

  it('a 7.2.0 oauth report parses with its score and protocol revision, and no profile', () => {
    const report = loadFixture('oauth-dcr-headless-closed-port-7.2.0-2026-12-13.json');
    expect(report.score?.protocolVersion).toBe('2025-11-25');
    expect(report.profile).toBeUndefined();
  });

  it('a 7.2.0 apps report parses', () => {
    const report = loadFixture('apps-closed-port-7.2.0-2026-12-13.json');
    expect(report.groups[0]?.cases.map((c) => c.id)).toContain('ui-tool-metadata-valid');
  });

  it('a report from before the outcome field (the retained 2026-07-26 alpha observations) still parses', () => {
    const report = loadFixture('apps-unauth-alpha-2026-07-26.json');
    expect(report.outcome).toBeUndefined();
    expect(report.groups[0]?.cases.map((c) => c.id)).toContain('ui-tools-present');
  });

  it('an incomplete report with its reason parses', () => {
    const report = reparse({
      ...parseReport(OAUTH_RAW),
      outcome: 'incomplete',
      incompleteReason: '2 of 4 selected check(s) could not run',
    });
    expect(report.incompleteReason).toContain('could not run');
  });
});

describe('the json-summary report schema stays strict: an unnamed field is refused', () => {
  it('a report-level field the schema does not name is refused', () => {
    expect(refused({ ...PROTOCOL, verdictHint: 'green' })).toBe(true);
  });

  it('a case-level field the schema does not name is refused', () => {
    expect(refused(withFirstCaseField('severity', 'high'))).toBe(true);
  });

  it('a score field the schema does not name is refused', () => {
    expect(refused({ ...PROTOCOL, score: { ...PROTOCOL.score, bonus: 1 } })).toBe(true);
  });

  it('a profile field the schema does not name is refused', () => {
    expect(refused({ ...PROTOCOL, profile: { ...PROTOCOL.profile, channel: 'beta' } })).toBe(true);
  });

  it('an outcome outside passed, failed and incomplete is refused', () => {
    expect(refused({ ...PROTOCOL, outcome: 'partial' })).toBe(true);
  });

  it('a skip reason outside not-applicable and could-not-run is refused', () => {
    expect(refused(withFirstCaseField('skipReason', 'deferred'))).toBe(true);
  });
});
