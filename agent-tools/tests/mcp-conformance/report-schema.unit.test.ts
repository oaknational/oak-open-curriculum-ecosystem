import { describe, expect, it } from 'vitest';

import { mcpjamReportSchema, reportOutcome } from '../../src/mcp-conformance/report-schema.js';
import { requireDefined } from './test-helpers/guards.js';
import {
  loadFixture,
  loadFixtureRaw,
  parseReport,
  reparse,
} from './test-helpers/fixture-loader.js';

const PROTOCOL_RAW = loadFixtureRaw('protocol-2025-11-25-closed-port-7.2.0-2026-12-13.json');
const OAUTH_RAW = loadFixtureRaw('oauth-dcr-headless-closed-port-7.2.0-2026-12-13.json');

const PROTOCOL = parseReport(PROTOCOL_RAW);
const PROTOCOL_GROUP = requireDefined(PROTOCOL.groups[0], 'first group');
const PROTOCOL_SCORE = requireDefined(PROTOCOL.score, 'protocol score');

/**
 * Advisory samples in the shape `@mcpjam/sdk` 12.4.0 writes them
 * (`readinessAdvisoryFields`): `group` is the group's id, `kind` is
 * `readiness`, and `status` is the advice's spec strength (`SHOULD`, `MAY`
 * or `Deprecation Notice`), on a passed advisory as on a raised one. The ids,
 * titles and message are the vendor's own protocol readiness advice.
 */
const ADVISORY = {
  id: 'readiness-tool-order-deterministic',
  title: 'Deterministic Tool Order',
  group: PROTOCOL_GROUP.id,
  kind: 'readiness',
  status: 'SHOULD',
  message:
    'tools/list returned the tools in a different order on a repeated call; a stable order keeps client-side caches, diffs, and model prompts stable across calls',
  details: { firstListing: ['a', 'b'], secondListing: ['b', 'a'] },
};
const PASSED_ADVISORY = {
  id: 'readiness-deprecated-feature-use',
  title: 'Deprecated Feature Use',
  group: PROTOCOL_GROUP.id,
  status: 'Deprecation Notice',
};
const SCORE_ADVISORY = { id: 'readiness-tool-order-deterministic', tier: 'should' };

/** The protocol report with its score's advisory entries replaced. */
function withScoreAdvisories(entries: readonly unknown[]) {
  return { ...PROTOCOL, score: { ...PROTOCOL_SCORE, advisories: entries } };
}

/** The protocol report with its one group replaced. */
function withGroup(group: unknown) {
  return { ...PROTOCOL, groups: [group] };
}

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
    const report = loadFixture('protocol-2025-11-25-closed-port-7.2.0-2026-12-13.json');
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

  it('the retained 2026-07-26 alpha OAuth report parses with its passed steps', () => {
    const report = loadFixture('oauth-dcr-headless-alpha-2026-07-26.json');
    const statuses = report.groups.flatMap((group) => group.cases.map((c) => c.status));
    expect(statuses.filter((status) => status === 'passed')).toHaveLength(10);
    expect(statuses.filter((status) => status === 'failed')).toHaveLength(1);
  });

  it('the retained 2026-07-26 alpha protocol report parses, and without an outcome reads as failed', () => {
    const report = loadFixture('protocol-unauth-alpha-2026-07-26.json');
    expect(report.outcome).toBeUndefined();
    expect(report.passed).toBe(false);
    expect(reportOutcome(report)).toBe('failed');
  });

  it('a report without an outcome that passed reads as passed', () => {
    const report = reparse({ ...PROTOCOL, outcome: undefined, passed: true });
    expect(reportOutcome(report)).toBe('passed');
  });

  it('a report advisory, a passed advisory and a score advisory entry are admitted', () => {
    const report = reparse({
      ...withScoreAdvisories([SCORE_ADVISORY]),
      advisories: [ADVISORY],
      passedAdvisories: [PASSED_ADVISORY],
    });
    expect(report.advisories).toEqual([ADVISORY]);
    expect(report.passedAdvisories).toEqual([PASSED_ADVISORY]);
    expect(report.score?.advisories).toEqual([SCORE_ADVISORY]);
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

  it('a report advisory field the schema does not name is refused', () => {
    expect(refused({ ...PROTOCOL, advisories: [{ ...ADVISORY, severity: 'high' }] })).toBe(true);
  });

  it('a passed advisory field the schema does not name is refused', () => {
    expect(refused({ ...PROTOCOL, passedAdvisories: [{ ...PASSED_ADVISORY, score: 1 }] })).toBe(
      true,
    );
  });

  it('a score advisory field the schema does not name is refused', () => {
    expect(refused(withScoreAdvisories([{ ...SCORE_ADVISORY, points: 2 }]))).toBe(true);
  });

  it('a score advisory tier outside should and may is refused', () => {
    expect(refused(withScoreAdvisories([{ ...SCORE_ADVISORY, tier: 'must' }]))).toBe(true);
  });

  it('a group field the schema does not name is refused', () => {
    expect(refused(withGroup({ ...PROTOCOL_GROUP, region: 'eu' }))).toBe(true);
  });

  it('a group without a target is refused, so every report names the endpoint it ran against', () => {
    expect(refused(withGroup({ ...PROTOCOL_GROUP, target: undefined }))).toBe(true);
  });
});
