import { describe, expect, it } from 'vitest';

import type { GhCommandExecutor } from '../../src/pr-watch/gh.js';
import {
  currentRepo,
  openPullRequestFor,
  pullRequestsSince,
  readLiveHarvest,
} from '../../src/review-cost/harvest.js';
import { requestKey } from './rest-replay.js';

/**
 * The live harvest reads GitHub's REST API page by page, so a list longer than
 * one page is read whole, and one that never ends is refused rather than
 * counted short. The gh seam is injected: no gh runs.
 */

const REPO = 'oaknational/example';
const PR = `repos/${REPO}/pulls/1023`;
const page = (n: number): string => `per_page=100&page=${String(n)}`;

const commit = (oid: string) => ({
  sha: oid,
  commit: { committer: { date: '2026-11-09T12:00:00Z' } },
});
const commitRun = (prefix: string, count: number) =>
  Array.from({ length: count }, (_unused, index) => commit(`${prefix}-${String(index)}`));

const pull = (commits: number) => ({
  number: 1023,
  head: { sha: 'oid-head' },
  base: { ref: 'main' },
  body: null,
  commits,
});

const MAIN_REFS = [
  { ref: 'refs/heads/main', object: { sha: 'base-tip' } },
  { ref: 'refs/heads/main-old', object: { sha: 'other-tip' } },
];

type Answers = ReadonlyMap<string, unknown>;

/** A gh that answers each read by its path and query; a list it was not given is empty. */
const gh =
  (answers: Answers): GhCommandExecutor =>
  (_file, args) =>
    JSON.stringify(answers.get(requestKey(args)) ?? []);

const answersWith = (extra: readonly (readonly [string, unknown])[]): Answers =>
  new Map<string, unknown>([
    [PR, pull(1)],
    [`${PR}/commits?${page(1)}`, [commit('oid-head')]],
    [`repos/${REPO}/git/matching-refs/heads/main`, MAIN_REFS],
    ...extra,
  ]);

const read = (answers: Answers) => readLiveHarvest({ number: 1023, repo: REPO, run: gh(answers) });

const review = (id: number, login: string | null, oid: string | null) => ({
  id,
  node_id: `PRR_${String(id)}`,
  user: login === null ? null : { login },
  state: 'COMMENTED',
  commit_id: oid,
  body: null,
});

const FULL_REVIEW_PAGE = Array.from({ length: 100 }, (_unused, id) => review(id, null, null));

/** A gh whose reviews never end: every page is full. */
const endless: GhCommandExecutor = (_file, args) => {
  const key = requestKey(args);
  return JSON.stringify(
    key.startsWith(`${PR}/reviews?`) ? FULL_REVIEW_PAGE : (answersWith([]).get(key) ?? []),
  );
};

const item = (number: number, state: string, mergedAt: string | null) => ({
  number,
  state,
  title: `#${String(number)}`,
  pull_request: { merged_at: mergedAt },
});

describe('readLiveHarvest', () => {
  it('reads every commit of a pull request whose history runs past one page', () => {
    const live = read(
      answersWith([
        [PR, pull(101)],
        [`${PR}/commits?${page(1)}`, commitRun('a', 100)],
        [`${PR}/commits?${page(2)}`, [commit('oid-head')]],
      ]),
    );

    expect(live.harvest.commits).toHaveLength(101);
    expect(live.harvest.commits.at(-1)?.oid).toBe('oid-head');
    expect(live.commitsWindowed).toBe(false);
  });

  it('says the commit list is windowed when GitHub serves fewer commits than the pull request holds', () => {
    const live = read(
      answersWith([
        [PR, pull(2583)],
        [`${PR}/commits?${page(1)}`, commitRun('a', 100)],
        [`${PR}/commits?${page(2)}`, commitRun('b', 100)],
        [`${PR}/commits?${page(3)}`, commitRun('c', 50)],
      ]),
    );

    expect(live.harvest.commits).toHaveLength(250);
    expect(live.commitsWindowed).toBe(true);
  });

  it('refuses a list that never ends, rather than counting it short', () => {
    expect(() => readLiveHarvest({ number: 1023, repo: REPO, run: endless })).toThrow(
      /refused rather than counted short/u,
    );
  });

  it('gathers replies under the first comment of their thread and binds the thread to that comment’s review', () => {
    const live = read(
      answersWith([
        [
          `${PR}/reviews?${page(1)}`,
          [
            review(7, 'copilot-pull-request-reviewer[bot]', 'oid-a'),
            review(9, 'a-person', 'oid-b'),
          ],
        ],
        [
          `${PR}/comments?${page(1)}`,
          [
            { id: 70, pull_request_review_id: 7, body: 'finding one' },
            { id: 71, pull_request_review_id: 7, body: 'finding two' },
            { id: 90, pull_request_review_id: 9, in_reply_to_id: 70, body: 'reply' },
          ],
        ],
      ]),
    );

    expect(live.harvest.reviewThreads).toStrictEqual([
      {
        reviewId: 'PRR_7',
        reviewCommitOid: 'oid-a',
        comments: [{ body: 'finding one' }, { body: 'reply' }],
      },
      { reviewId: 'PRR_7', reviewCommitOid: 'oid-a', comments: [{ body: 'finding two' }] },
    ]);
    expect(live.harvest.reviews.map((each) => each.author)).toStrictEqual([
      'copilot-pull-request-reviewer',
      'a-person',
    ]);
  });

  it('reads the review comments before the reviews, so a review submitted between the reads is still listed', () => {
    const seen: string[] = [];
    const run: GhCommandExecutor = (file, args, options) => {
      seen.push(requestKey(args));
      return gh(answersWith([]))(file, args, options);
    };

    readLiveHarvest({ number: 1023, repo: REPO, run });

    expect(seen.indexOf(`${PR}/comments?${page(1)}`)).toBeLessThan(
      seen.indexOf(`${PR}/reviews?${page(1)}`),
    );
  });

  it('refuses a review comment whose review GitHub did not list, rather than price its thread as unbound', () => {
    expect(() =>
      read(
        answersWith([
          [`${PR}/comments?${page(1)}`, [{ id: 80, pull_request_review_id: 8, body: 'finding' }]],
        ]),
      ),
    ).toThrow(/review 8/u);
  });

  it('reads the base branch tip by its exact name, and none when the base is gone', () => {
    expect(read(answersWith([])).baseRefOid).toBe('base-tip');
    expect(
      read(answersWith([[`repos/${REPO}/git/matching-refs/heads/main`, []]])).baseRefOid,
    ).toBeUndefined();
  });
});

describe('the pull request listings', () => {
  it('finds the open pull request whose head is the branch, whoever owns the head (a fork’s too)', () => {
    const seen: string[] = [];
    const run: GhCommandExecutor = (_file, args) => {
      seen.push(requestKey(args));
      return JSON.stringify([
        { number: 5, head: { ref: 'other' } },
        { number: 1218, head: { ref: 'feat/x' } },
      ]);
    };

    expect(openPullRequestFor('feat/x', REPO, run)).toBe(1218);
    expect(seen).toStrictEqual([`repos/${REPO}/pulls?state=open&per_page=100&page=1`]);
    expect(openPullRequestFor('feat/y', REPO, run)).toBeNull();
  });

  it('lists pull requests updated since a day, a merged one as MERGED', () => {
    const run: GhCommandExecutor = (_file, args) => {
      expect(requestKey(args)).toBe(
        `search/issues?q=repo:${REPO} is:pr updated:>=2026-12-01&sort=created&order=desc&per_page=100`,
      );
      return JSON.stringify({
        items: [
          item(3, 'open', null),
          item(2, 'closed', '2026-12-02T10:00:00Z'),
          item(1, 'closed', null),
        ],
      });
    };

    expect(
      pullRequestsSince('2026-12-01', REPO, run).map(({ number, state }) => [number, state]),
    ).toStrictEqual([
      [3, 'OPEN'],
      [2, 'MERGED'],
      [1, 'CLOSED'],
    ]);
  });

  it('names the current repository from the checkout’s remote over REST', () => {
    const run: GhCommandExecutor = (_file, args) => {
      expect(args).toStrictEqual(['api', 'repos/{owner}/{repo}', '--jq', '.full_name']);
      return 'oaknational/example\n';
    };

    expect(currentRepo(run)).toBe(REPO);
  });
});
