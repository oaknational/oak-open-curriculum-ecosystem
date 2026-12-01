import { describe, expect, it } from 'vitest';

import { buildSnapshot, classifyCheck, parseReviewComments, type PrSnapshot } from './index.js';

const prViewJson = {
  number: 221,
  state: 'OPEN',
  mergeable: 'MERGEABLE',
  mergeStateStatus: 'CLEAN',
  reviewDecision: '',
  headRefOid: '20d61cb74d4c9cffdcd536d11992be960756f800',
  statusCheckRollup: [
    { __typename: 'CheckRun', status: 'COMPLETED', conclusion: 'SUCCESS' },
    { __typename: 'CheckRun', status: 'COMPLETED', conclusion: 'FAILURE' },
    { __typename: 'CheckRun', status: 'IN_PROGRESS', conclusion: null },
    { __typename: 'StatusContext', state: 'SUCCESS' },
  ],
  comments: [{ id: 'IC_kwDO1', author: { login: 'vercel' } }],
};

// REST-shaped review comments (numeric id, user.login) — the gh api surface.
const reviewCommentsJson = [{ id: 3465383611, user: { login: 'Copilot' } }];

// One slurped GraphQL reviewThreads page — the third gh surface.
const reviewThreadPagesJson = [
  {
    data: {
      repository: {
        pullRequest: {
          reviewThreads: {
            totalCount: 2,
            pageInfo: { hasNextPage: false, endCursor: null },
            nodes: [{ isResolved: true }, { isResolved: false }],
          },
        },
      },
    },
  },
];

describe('buildSnapshot', () => {
  it('normalises the three gh surfaces into one snapshot with checks, comments, and thread counts', () => {
    expect(buildSnapshot(prViewJson, reviewCommentsJson, reviewThreadPagesJson)).toStrictEqual({
      number: 221,
      state: 'OPEN',
      mergeable: 'MERGEABLE',
      mergeStateStatus: 'CLEAN',
      reviewDecision: '',
      headRefOid: '20d61cb74d4c9cffdcd536d11992be960756f800',
      checks: { total: 4, passed: 2, failed: 1, pending: 1 },
      issueComments: [{ id: 'IC_kwDO1', author: 'vercel' }],
      reviewComments: [{ id: '3465383611', author: 'Copilot' }],
      reviewThreads: { total: 2, unresolved: 1 },
    } satisfies PrSnapshot);
  });

  it('defaults checks and comments to empty when those surfaces are absent', () => {
    const bare = buildSnapshot(
      { ...prViewJson, statusCheckRollup: undefined, comments: undefined },
      [],
      reviewThreadPagesJson,
    );
    expect(bare.checks).toStrictEqual({ total: 0, passed: 0, failed: 0, pending: 0 });
    expect(bare.issueComments).toStrictEqual([]);
    expect(bare.reviewComments).toStrictEqual([]);
  });

  it('treats a null statusCheckRollup (PR with no checks) as zero checks', () => {
    const snap = buildSnapshot(
      { ...prViewJson, statusCheckRollup: null },
      [],
      reviewThreadPagesJson,
    );
    expect(snap.checks).toStrictEqual({ total: 0, passed: 0, failed: 0, pending: 0 });
  });

  it('a superseded twin run does not hold the summary un-green (PR #846 residue class)', () => {
    // Same defect class as the settlement reader's: without the
    // latest-run-per-check reduction, a concurrency-cancelled twin held
    // `pr watch` un-green forever on a head GitHub evaluated as green.
    const snap = buildSnapshot(
      {
        ...prViewJson,
        statusCheckRollup: [
          {
            __typename: 'CheckRun',
            name: 'build',
            workflowName: 'CI',
            status: 'COMPLETED',
            conclusion: 'CANCELLED',
            startedAt: '2026-08-13T21:17:17Z',
            completedAt: '2026-08-13T21:17:18Z',
          },
          {
            __typename: 'CheckRun',
            name: 'build',
            workflowName: 'CI',
            status: 'COMPLETED',
            conclusion: 'SUCCESS',
            startedAt: '2026-08-13T21:18:00Z',
            completedAt: '2026-08-13T21:20:12Z',
          },
        ],
      },
      [],
      reviewThreadPagesJson,
    );
    expect(snap.checks).toStrictEqual({ total: 1, passed: 1, failed: 0, pending: 0 });
  });

  it('fails loud on a genuinely malformed (non-array) statusCheckRollup', () => {
    expect(() =>
      buildSnapshot({ ...prViewJson, statusCheckRollup: 'broken' }, [], reviewThreadPagesJson),
    ).toThrow();
  });

  it('normalises a null reviewDecision (repo with no required-review policy) to an empty string', () => {
    const snap = buildSnapshot({ ...prViewJson, reviewDecision: null }, [], reviewThreadPagesJson);
    expect(snap.reviewDecision).toBe('');
  });

  it('falls back to "unknown" for a comment whose author is null (deleted account)', () => {
    const withNullAuthor = buildSnapshot(
      { ...prViewJson, comments: [{ id: 'IC_x', author: null }] },
      [{ id: 9, user: null }],
      reviewThreadPagesJson,
    );
    expect(withNullAuthor.issueComments).toStrictEqual([{ id: 'IC_x', author: 'unknown' }]);
    expect(withNullAuthor.reviewComments).toStrictEqual([{ id: '9', author: 'unknown' }]);
  });

  it('throws at the boundary when a required field is missing', () => {
    const withoutMergeable = {
      number: 221,
      state: 'OPEN',
      mergeStateStatus: 'CLEAN',
      reviewDecision: '',
      headRefOid: 'abc',
      statusCheckRollup: [],
      comments: [],
    };
    expect(() => buildSnapshot(withoutMergeable, [], reviewThreadPagesJson)).toThrow();
  });

  it('fails loud on a malformed review-threads surface rather than degrading to zero', () => {
    expect(() => buildSnapshot(prViewJson, reviewCommentsJson, 'broken')).toThrow();
  });

  it('counts an unrecognised rollup item type as pending rather than rejecting it', () => {
    const snap = buildSnapshot(
      { ...prViewJson, statusCheckRollup: [{ __typename: 'SomeFutureCheckType', whatever: true }] },
      [],
      reviewThreadPagesJson,
    );
    expect(snap.checks).toStrictEqual({ total: 1, passed: 0, failed: 0, pending: 1 });
  });
});

describe('parseReviewComments', () => {
  it('normalises numeric ids to strings and reads user.login', () => {
    expect(parseReviewComments(reviewCommentsJson)).toStrictEqual([
      { id: '3465383611', author: 'Copilot' },
    ]);
  });
});

/** The live shape: status IN_PROGRESS on a run that started and completed. */
const stuckRun = {
  __typename: 'CheckRun',
  status: 'IN_PROGRESS',
  startedAt: '2026-12-01T15:20:02Z',
  completedAt: '2026-12-01T15:20:06Z',
};

describe('classifyCheck', () => {
  it('treats a CheckRun with no conclusion as pending, whatever its status', () => {
    expect(classifyCheck({ __typename: 'CheckRun', status: 'QUEUED', conclusion: null })).toBe(
      'pending',
    );
    expect(classifyCheck({ __typename: 'CheckRun', status: 'IN_PROGRESS', conclusion: null })).toBe(
      'pending',
    );
    expect(classifyCheck({ __typename: 'CheckRun', status: 'IN_PROGRESS', conclusion: '' })).toBe(
      'pending',
    );
    expect(classifyCheck({ __typename: 'CheckRun', status: 'IN_PROGRESS' })).toBe('pending');
  });

  // A check run that carries a conclusion and a real completion time is
  // finished, whatever its status says: GitHub can leave the status at
  // IN_PROGRESS on a run whose steps and workflow have completed, and its
  // own rollup then reads the conclusion.
  it('treats an IN_PROGRESS CheckRun with a passing conclusion and a completion time as passed', () => {
    expect(classifyCheck({ ...stuckRun, conclusion: 'SUCCESS' })).toBe('passed');
  });

  it('treats an IN_PROGRESS CheckRun with a failing conclusion and a completion time as failed', () => {
    expect(classifyCheck({ ...stuckRun, conclusion: 'FAILURE' })).toBe('failed');
  });

  it('treats an IN_PROGRESS CheckRun with an unrecognised conclusion as pending', () => {
    expect(classifyCheck({ ...stuckRun, conclusion: 'BRAND_NEW' })).toBe('pending');
  });

  // Without a real completion time nothing but the conclusion says the run
  // ended, and a green run would anchor the checks-green time on no instant.
  // `gh pr view` writes an absent completion as the zero time, not null.
  it('keeps an IN_PROGRESS CheckRun with a conclusion pending when its completion time is not a real instant', () => {
    for (const completedAt of [
      undefined,
      null,
      '0001-01-01T00:00:00Z',
      'not-a-timestamp',
      '2026-12-01T15:20:01Z', // earlier than the start
    ]) {
      expect(classifyCheck({ ...stuckRun, conclusion: 'SUCCESS', completedAt })).toBe('pending');
      expect(classifyCheck({ ...stuckRun, conclusion: 'FAILURE', completedAt })).toBe('pending');
    }
  });

  it('keeps an IN_PROGRESS CheckRun pending when start and completion are both the zero time', () => {
    expect(
      classifyCheck({
        __typename: 'CheckRun',
        status: 'IN_PROGRESS',
        conclusion: 'SUCCESS',
        startedAt: '0001-01-01T00:00:00Z',
        completedAt: '0001-01-01T00:00:00Z',
      }),
    ).toBe('pending');
  });

  it('classifies a COMPLETED CheckRun by its conclusion whatever its completion time', () => {
    for (const completedAt of [undefined, null, '0001-01-01T00:00:00Z']) {
      expect(
        classifyCheck({
          __typename: 'CheckRun',
          status: 'COMPLETED',
          conclusion: 'SUCCESS',
          completedAt,
        }),
      ).toBe('passed');
    }
  });

  it('treats a COMPLETED CheckRun with an unrecognised conclusion as pending, not failed', () => {
    expect(
      classifyCheck({ __typename: 'CheckRun', status: 'COMPLETED', conclusion: 'BRAND_NEW' }),
    ).toBe('pending');
  });

  it('maps SKIPPED and NEUTRAL conclusions to passed', () => {
    expect(
      classifyCheck({ __typename: 'CheckRun', status: 'COMPLETED', conclusion: 'SKIPPED' }),
    ).toBe('passed');
    expect(
      classifyCheck({ __typename: 'CheckRun', status: 'COMPLETED', conclusion: 'NEUTRAL' }),
    ).toBe('passed');
  });

  it('maps a StatusContext ERROR or FAILURE state to failed and PENDING to pending', () => {
    expect(classifyCheck({ __typename: 'StatusContext', state: 'ERROR' })).toBe('failed');
    expect(classifyCheck({ __typename: 'StatusContext', state: 'FAILURE' })).toBe('failed');
    expect(classifyCheck({ __typename: 'StatusContext', state: 'PENDING' })).toBe('pending');
  });

  it('maps a CANCELLED CheckRun conclusion to failed', () => {
    expect(
      classifyCheck({ __typename: 'CheckRun', status: 'COMPLETED', conclusion: 'CANCELLED' }),
    ).toBe('failed');
  });
});
