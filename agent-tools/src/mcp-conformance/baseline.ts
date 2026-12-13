/**
 * Pure named-verdict comparison of one parsed MCPJam json-summary report
 * against one committed baseline (MCP-189). No IO — callers hand in parsed,
 * boundary-validated values; the comparison is deterministic and
 * target-agnostic (it reads check ids, statuses, skip reasons, pending
 * marks, error text, the vendor outcome and the profile stamp, never the
 * report's `target`, duration or score fields).
 */
import { typeSafeHasOwn, typeSafeKeys } from '@oaknational/type-helpers';

import { compareReportLevel } from './baseline-report-level.js';
import { describeExpectedFailure, type Baseline, type ExpectedCheck } from './baseline-schema.js';
import { type McpjamCase, type McpjamReport, type McpjamSkipReason } from './report-schema.js';
import { type CheckDivergence, type Divergence } from './types.js';

/**
 * Flatten every group's cases into one id-keyed map. Duplicate ids across
 * groups are surfaced as divergences, never last-wins — as the dependency
 * moves, a future mcpjam could emit one id twice (a failed then a
 * passed instance), and silent last-wins would mask exactly the failure
 * this module exists to expose.
 */
function casesById(report: McpjamReport): {
  readonly byId: ReadonlyMap<string, McpjamCase>;
  readonly duplicates: readonly Divergence[];
} {
  const byId = new Map<string, McpjamCase>();
  const duplicates: CheckDivergence[] = [];
  for (const group of report.groups) {
    for (const oneCase of group.cases) {
      if (byId.has(oneCase.id)) {
        duplicates.push({
          kind: 'duplicate-check',
          checkId: oneCase.id,
          message: `check "${oneCase.id}" appears more than once in the run — ambiguous verdict input (tool drift); adjudicate and re-seed deliberately`,
        });
      } else {
        byId.set(oneCase.id, oneCase);
      }
    }
  }
  return { byId, duplicates };
}

function compareFailedCase(
  observed: McpjamCase,
  expected: ExpectedCheck,
): CheckDivergence | undefined {
  if (expected.status !== 'fail') {
    return {
      kind: 'unexpected-failure',
      checkId: observed.id,
      message: `check "${observed.id}" failed but the baseline expects ${expected.status}: ${observed.error ?? '(no error text)'}`,
    };
  }
  // An unpinned expected failure matches any failure: its text is a third party's.
  if ('errorUnpinned' in expected || (observed.error ?? '').includes(expected.errorIncludes)) {
    return undefined;
  }
  return {
    kind: 'failure-shape-mismatch',
    checkId: observed.id,
    message: `check "${observed.id}" failed as expected but the error no longer contains "${expected.errorIncludes}": ${observed.error ?? '(no error text)'}`,
  };
}

function compareSkipReason(
  observed: McpjamCase,
  expectedReason: McpjamSkipReason,
): CheckDivergence | undefined {
  if (observed.skipReason === expectedReason) {
    return undefined;
  }
  return {
    kind: 'skip-reason-mismatch',
    checkId: observed.id,
    message: `check "${observed.id}" skipped as ${observed.skipReason ?? '(no structured reason)'} but the baseline expects ${expectedReason}: ${observed.error ?? '(no skip reason)'}`,
  };
}

function compareSkippedCase(
  observed: McpjamCase,
  expected: ExpectedCheck,
): CheckDivergence | undefined {
  if (expected.status !== 'skip') {
    return {
      kind: 'new-skip',
      checkId: observed.id,
      message: `check "${observed.id}" skipped but the baseline expects ${expected.status}: ${observed.error ?? '(no skip reason)'}`,
    };
  }
  // The REASON is part of the pin: an expected skip matched on status alone
  // would let a broken-prerequisite skip read as the applicability skip that
  // was baselined. The structured reason is compared first, then the text.
  const structured = compareSkipReason(observed, expected.skipReason);
  if (structured !== undefined) {
    return structured;
  }
  if (!(observed.error ?? '').includes(expected.reasonIncludes)) {
    return {
      kind: 'skip-reason-mismatch',
      checkId: observed.id,
      message: `check "${observed.id}" skipped as expected but the reason no longer contains "${expected.reasonIncludes}": ${observed.error ?? '(no skip reason)'}`,
    };
  }
  return undefined;
}

function comparePassedCase(
  observed: McpjamCase,
  expected: ExpectedCheck,
): CheckDivergence | undefined {
  if (expected.status === 'skip') {
    return {
      kind: 'vanished-skip',
      checkId: observed.id,
      message: `check "${observed.id}" passed but the baseline expects a skip — the expected-skip set moved; adjudicate and re-seed deliberately`,
    };
  }
  if (expected.status === 'fail') {
    return {
      kind: 'unexpected-pass',
      checkId: observed.id,
      message: `check "${observed.id}" passed but the baseline expects a failure ${describeExpectedFailure(expected)} — the expected terminal state moved`,
    };
  }
  return undefined;
}

function compareStatus(observed: McpjamCase, expected: ExpectedCheck): CheckDivergence | undefined {
  switch (observed.status) {
    case 'failed':
      return compareFailedCase(observed, expected);
    case 'skipped':
      return compareSkippedCase(observed, expected);
    case 'passed':
      return comparePassedCase(observed, expected);
    default: {
      // Compile-time exhaustiveness: a new status in the vendor enum fails
      // the build here instead of silently mis-routing to a status branch.
      const exhaustive: never = observed.status;
      return exhaustive;
    }
  }
}

/** One check's divergence, and whether both sides mark the check pending. */
interface CheckFinding {
  readonly divergence: CheckDivergence;
  readonly pending: boolean;
}

/** The observed status with its structured skip reason, when it has one. */
function observedStatus(observed: McpjamCase): string {
  return observed.skipReason === undefined
    ? observed.status
    : `${observed.status} (${observed.skipReason})`;
}

function compareObservedCase(observed: McpjamCase, baseline: Baseline): CheckFinding | undefined {
  const observedPending = observed.pending === true;
  // Own-property guard: `expected` is a plain object, so a bare index for a
  // novel check named `toString`/`constructor` would resolve an inherited
  // prototype member and silently skip the novel-check branch.
  const expected = typeSafeHasOwn(baseline.expected, observed.id)
    ? baseline.expected[observed.id]
    : undefined;
  if (expected === undefined) {
    // A pending mark from the run alone never softens a novel check: the
    // baseline has not seen it, so nothing vouches that it is unscored drift.
    return {
      pending: false,
      divergence: {
        kind: 'novel-check',
        checkId: observed.id,
        message: `check "${observed.id}" (${observed.status}${observedPending ? ', pending' : ''}) is not in the ${baseline.suite}/${baseline.mode} baseline — tool drift or a baseline edit; adjudicate and re-seed deliberately`,
      },
    };
  }
  const expectedPending = expected.pending === true;
  if (observedPending !== expectedPending) {
    return {
      pending: false,
      divergence: {
        kind: 'pending-mismatch',
        checkId: observed.id,
        message: `check "${observed.id}" (${observedStatus(observed)}) is ${observedPending ? 'pending (unscored)' : 'scored'} in the run but ${expectedPending ? 'pending' : 'scored'} in the baseline — its scoring status moved; adjudicate and re-seed deliberately`,
      },
    };
  }
  // Both sides agree on the pending mark here, so a pending finding is drift
  // on a check both sides mark pending.
  const divergence = compareStatus(observed, expected);
  return divergence === undefined ? undefined : { divergence, pending: observedPending };
}

/** Baseline checks absent from the run: each is hard, pending or not (a removed or renamed check). */
function missingChecks(
  baseline: Baseline,
  observed: ReadonlyMap<string, McpjamCase>,
): readonly CheckDivergence[] {
  return typeSafeKeys(baseline.expected)
    .filter((expectedId) => !observed.has(expectedId))
    .map((expectedId) => {
      const label =
        baseline.expected[expectedId]?.pending === true
          ? `"${expectedId}" (pending)`
          : `"${expectedId}"`;
      return {
        kind: 'missing-check',
        checkId: expectedId,
        message: `baseline check ${label} is absent from the run — tool drift (a removed or renamed check); adjudicate and re-seed deliberately`,
      };
    });
}

/** The comparison result: the verdict, its divergences, and the reported pending drift. */
interface BaselineComparison {
  readonly verdict: 'pass' | 'fail';
  readonly divergences: readonly Divergence[];
  readonly pendingDivergences: readonly Divergence[];
}

/**
 * Compare a parsed report against a baseline. The verdict is `pass` iff the
 * divergence list is empty: zero unexpected failures, the observed skip/fail
 * sets exactly matching the baseline (the MCP-189 bar — a new or vanished
 * skip is a loud failure, never silent drift), and the vendor outcome and
 * profile matching their pins. Drift on a check both sides mark pending is
 * reported in `pendingDivergences` and never fails the verdict; a pending
 * mark on one side only (a novel check, a missing check, a moved mark) is a
 * hard divergence.
 */
export function compareRunToBaseline(report: McpjamReport, baseline: Baseline): BaselineComparison {
  const observed = casesById(report);
  const divergences: Divergence[] = [...observed.duplicates];
  const pendingDivergences: Divergence[] = [];
  for (const oneCase of observed.byId.values()) {
    const finding = compareObservedCase(oneCase, baseline);
    if (finding !== undefined) {
      (finding.pending ? pendingDivergences : divergences).push(finding.divergence);
    }
  }
  divergences.push(
    ...missingChecks(baseline, observed.byId),
    ...compareReportLevel(report, baseline),
  );
  return { verdict: divergences.length === 0 ? 'pass' : 'fail', divergences, pendingDivergences };
}
