import { describe, expect, it } from 'vitest';

import { mcpjamReportSchema } from '../../src/mcp-conformance/report-schema.js';
import { requireDefined } from './test-helpers/guards.js';
import {
  loadFixture,
  loadFixtureRaw,
  parseReport,
  rawWithTopLevel,
} from './test-helpers/fixture-loader.js';

const PROTOCOL_RAW = loadFixtureRaw('protocol-closed-port-7.2.0-2026-12-13.json');
const OAUTH_RAW = loadFixtureRaw('oauth-dcr-headless-closed-port-7.2.0-2026-12-13.json');

function refused(raw: string): boolean {
  return !mcpjamReportSchema.safeParse(JSON.parse(raw)).success;
}

/** Patch the first case of the first group of a raw report. */
function rawWithFirstCase<P>(raw: string, patch: P): string {
  const report = parseReport(raw);
  const group = requireDefined(report.groups[0], 'first group');
  const first = requireDefined(group.cases[0], 'first case');
  return rawWithTopLevel(raw, {
    groups: [{ ...group, cases: [Object.assign({}, first, patch), ...group.cases.slice(1)] }],
  });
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
    const raw = rawWithTopLevel(OAUTH_RAW, {
      outcome: 'incomplete',
      incompleteReason: '2 of 4 selected check(s) could not run',
    });
    expect(parseReport(raw).incompleteReason).toContain('could not run');
  });
});

describe('the json-summary report schema stays strict: an unnamed field is refused', () => {
  it('a report-level field the schema does not name is refused', () => {
    expect(refused(rawWithTopLevel(PROTOCOL_RAW, { verdictHint: 'green' }))).toBe(true);
  });

  it('a case-level field the schema does not name is refused', () => {
    expect(refused(rawWithFirstCase(PROTOCOL_RAW, { severity: 'high' }))).toBe(true);
  });

  it('a score field the schema does not name is refused', () => {
    const report = parseReport(PROTOCOL_RAW);
    const raw = rawWithTopLevel(PROTOCOL_RAW, { score: { ...report.score, bonus: 1 } });
    expect(refused(raw)).toBe(true);
  });

  it('a profile field the schema does not name is refused', () => {
    const report = parseReport(PROTOCOL_RAW);
    const raw = rawWithTopLevel(PROTOCOL_RAW, { profile: { ...report.profile, channel: 'beta' } });
    expect(refused(raw)).toBe(true);
  });

  it('an outcome outside passed, failed and incomplete is refused', () => {
    expect(refused(rawWithTopLevel(PROTOCOL_RAW, { outcome: 'partial' }))).toBe(true);
  });

  it('a skip reason outside not-applicable and could-not-run is refused', () => {
    expect(refused(rawWithFirstCase(PROTOCOL_RAW, { skipReason: 'deferred' }))).toBe(true);
  });

  it('a report whose passed flag contradicts its outcome is refused', () => {
    expect(refused(rawWithTopLevel(PROTOCOL_RAW, { passed: true }))).toBe(true);
  });
});
