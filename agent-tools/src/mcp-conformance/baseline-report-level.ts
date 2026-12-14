/**
 * The report-level pins of a baseline comparison (MCP-189): the vendor's run
 * outcome and the conformance profile stamp. Pure; split from `baseline.ts`,
 * which compares check by check, so each comparison concern stays one
 * readable module.
 */
import { type Baseline, type ProfilePin } from './baseline-schema.js';
import { reportOutcome, type McpjamProfile, type McpjamReport } from './report-schema.js';
import { type ReportDivergence } from './types.js';

const RESEED =
  'scores across profiles are not the same measurement; adjudicate and re-seed deliberately';

function describeProfile(profile: {
  readonly profileId: string;
  readonly profileVersion: string;
  readonly manifestDigest: string;
}): string {
  return `${profile.profileId}@${profile.profileVersion} (manifest ${profile.manifestDigest})`;
}

/**
 * The profile pin: scores from different profile ids, versions or manifests
 * are not the same measurement, so any difference — including a profile
 * appearing or vanishing — is a hard failure that names the re-seed.
 */
function compareProfile(
  observed: McpjamProfile | undefined,
  pin: ProfilePin,
): ReportDivergence | undefined {
  if (pin === null) {
    return observed === undefined
      ? undefined
      : {
          kind: 'profile-mismatch',
          message: `the run carries conformance profile ${describeProfile(observed)} but the baseline expects none — ${RESEED}`,
        };
  }
  if (observed === undefined) {
    return {
      kind: 'profile-mismatch',
      message: `the baseline pins conformance profile ${describeProfile(pin)} but the run carries none — ${RESEED}`,
    };
  }
  const same =
    observed.profileId === pin.profileId &&
    observed.profileVersion === pin.profileVersion &&
    observed.manifestDigest === pin.manifestDigest;
  return same
    ? undefined
    : {
        kind: 'profile-mismatch',
        message: `the run's conformance profile ${describeProfile(observed)} differs from the baseline's ${describeProfile(pin)} — ${RESEED}`,
      };
}

/** The vendor's incomplete reason, as a message suffix when there is one. */
function incompleteSuffix(report: McpjamReport): string {
  return report.incompleteReason === undefined ? '' : `: ${report.incompleteReason}`;
}

/**
 * The report-level pins: the vendor outcome (never the verdict itself — an
 * expected `incomplete` stays green while it holds) and the profile.
 */
export function compareReportLevel(
  report: McpjamReport,
  baseline: Baseline,
): readonly ReportDivergence[] {
  const divergences: ReportDivergence[] = [];
  const outcome = reportOutcome(report);
  if (outcome !== baseline.expected_outcome) {
    divergences.push({
      kind: 'outcome-mismatch',
      message: `the run's vendor outcome is "${outcome}" but the baseline expects "${baseline.expected_outcome}"${incompleteSuffix(report)} — adjudicate and re-seed deliberately`,
    });
  }
  const profile = compareProfile(report.profile, baseline.profile);
  if (profile !== undefined) {
    divergences.push(profile);
  }
  return divergences;
}
