import { execFileSync } from 'node:child_process';

import { z } from 'zod';

import { GH_EXEC_OPTIONS, type GhCommandExecutor } from '../pr-watch/gh.js';
import type { PricingHarvest } from './measure.js';

/**
 * The live inputs the gate reads, through GitHub's REST API, which every
 * session class reaches (a Claude cloud session is refused GraphQL): the pull
 * request with its description, its commits in branch order, its reviews, its
 * review comments gathered into threads, and the tip of its base branch.
 * Everything else in the gate is pure.
 *
 * Every list is read page by page until a short page, so nothing is counted
 * short; a list that runs past {@link MAX_PAGES} is refused. GitHub serves at
 * most a pull request's 250 commits, so the harvest also says when the list is
 * windowed (fewer commits served than the pull request holds); the gate
 * refuses a windowed list that loses a reviewed head.
 */

const PER_PAGE = 100;

/** Ten pages (a thousand items) is the most read; GitHub serves at most 250 commits. */
const MAX_PAGES = 10;

/** GitHub's REST API names an app's account `<slug>[bot]`; GraphQL and the declared reviewers name it `<slug>`. */
const BOT_SUFFIX = '[bot]';

const USER = z.object({ login: z.string().min(1) }).nullable();

const PULL = z.object({
  head: z.object({ sha: z.string().min(1) }),
  base: z.object({ ref: z.string().min(1) }),
  body: z.string().nullable(),
  commits: z.number().int().nonnegative(),
});

const COMMIT = z.object({
  sha: z.string().min(1),
  commit: z.object({ committer: z.object({ date: z.string().min(1) }) }),
});

const REVIEW = z.object({
  id: z.number().int().nonnegative(),
  node_id: z.string().min(1),
  user: USER,
  state: z.string().min(1),
  commit_id: z.string().min(1).nullable(),
  body: z.string().nullable(),
});

const REVIEW_COMMENT = z.object({
  id: z.number().int().nonnegative(),
  pull_request_review_id: z.number().int().nonnegative().nullable(),
  in_reply_to_id: z.number().int().nonnegative().optional(),
  body: z.string(),
});

const MATCHING_REFS = z.array(
  z.object({ ref: z.string().min(1), object: z.object({ sha: z.string().min(1) }) }),
);

type Review = z.infer<typeof REVIEW>;
type ReviewComment = z.infer<typeof REVIEW_COMMENT>;

export interface LiveHarvest {
  readonly harvest: PricingHarvest;
  readonly body: string;
  /** The tip of the pull request's base branch as GitHub holds it; undefined when the base is gone. */
  readonly baseRefOid: string | undefined;
  /** True when GitHub served fewer commits than the pull request holds: it serves at most 250. */
  readonly commitsWindowed: boolean;
}

interface HarvestOptions {
  readonly number: number;
  readonly repo: string;
  readonly run?: GhCommandExecutor;
}

export interface ListedPullRequest {
  readonly number: number;
  readonly state: string; // OPEN, CLOSED or MERGED
  readonly title: string;
  readonly mergedAt: string | null;
}

/** One `gh api` GET of a REST path, its parameters sent as the query string. */
function restGet(
  run: GhCommandExecutor,
  path: string,
  params: readonly (readonly [string, string])[] = [],
): unknown {
  const fields = params.flatMap(([key, value]) => ['-f', `${key}=${value}`]);
  return JSON.parse(run('gh', ['api', '-X', 'GET', path, ...fields], GH_EXEC_OPTIONS));
}

/** Every item of a paged REST list: page after page until a short one. */
function readPages<T extends z.ZodType>(
  run: GhCommandExecutor,
  path: string,
  item: T,
): z.infer<T>[] {
  const items: z.infer<T>[] = [];
  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const batch = z.array(item).parse(
      restGet(run, path, [
        ['per_page', String(PER_PAGE)],
        ['page', String(page)],
      ]),
    );
    items.push(...batch);
    if (batch.length < PER_PAGE) {
      return items;
    }
  }
  throw new Error(
    `${path} runs past ${String(MAX_PAGES)} pages of ${String(PER_PAGE)}; refused rather than counted short`,
  );
}

const loginOf = (user: z.infer<typeof USER>): string => {
  if (user === null) {
    return '';
  }
  return user.login.endsWith(BOT_SUFFIX) ? user.login.slice(0, -BOT_SUFFIX.length) : user.login;
};

/**
 * The review threads: GitHub lists review comments in ascending id order, and a
 * reply names the thread's first comment in `in_reply_to_id`. The thread's
 * round is the review its first comment belongs to, and that review's commit.
 */
function threadsOf(
  comments: readonly ReviewComment[],
  reviews: readonly Review[],
): PricingHarvest['reviewThreads'] {
  const reviewById = new Map(reviews.map((review) => [review.id, review]));
  const threads = new Map<number, ReviewComment[]>();
  for (const comment of comments) {
    const root = comment.in_reply_to_id ?? comment.id;
    threads.set(root, [...(threads.get(root) ?? []), comment]);
  }
  return [...threads.values()].map((thread) => {
    const reviewId = thread[0]?.pull_request_review_id ?? null;
    const review = reviewId === null ? undefined : reviewById.get(reviewId);
    return {
      reviewId: review?.node_id ?? null,
      reviewCommitOid: review?.commit_id ?? null,
      comments: thread.map((comment) => ({ body: comment.body })),
    };
  });
}

/** The tip of a branch, or undefined when the repository no longer holds it. */
function branchTip(run: GhCommandExecutor, repo: string, branch: string): string | undefined {
  const refs = MATCHING_REFS.parse(restGet(run, `repos/${repo}/git/matching-refs/heads/${branch}`));
  return refs.find((ref) => ref.ref === `refs/heads/${branch}`)?.object.sha;
}

/** Read the pull request's harvest and description through GitHub's REST API. */
export function readLiveHarvest(options: HarvestOptions): LiveHarvest {
  const run = options.run ?? execFileSync;
  const path = `repos/${options.repo}/pulls/${String(options.number)}`;
  const pull = PULL.parse(restGet(run, path));
  const commits = readPages(run, `${path}/commits`, COMMIT);
  const reviews = readPages(run, `${path}/reviews`, REVIEW);
  const comments = readPages(run, `${path}/comments`, REVIEW_COMMENT);
  return {
    harvest: {
      headRefOid: pull.head.sha,
      commits: commits.map((commit) => ({
        oid: commit.sha,
        committedDate: commit.commit.committer.date,
      })),
      reviews: reviews.map((review) => ({
        id: review.node_id,
        author: loginOf(review.user),
        state: review.state,
        commitOid: review.commit_id,
        body: review.body ?? '',
      })),
      reviewThreads: threadsOf(comments, reviews),
    },
    body: pull.body ?? '',
    baseRefOid: branchTip(run, options.repo, pull.base.ref),
    commitsWindowed: commits.length < pull.commits,
  };
}

const OPEN_PULL_REQUESTS = z.array(z.object({ number: z.number().int().positive() }));

/** The open pull request whose head is the given branch of the repository, or null when none is open. */
export function openPullRequestFor(
  branch: string,
  repo: string,
  run: GhCommandExecutor = execFileSync,
): number | null {
  const [owner] = repo.split('/');
  const open = OPEN_PULL_REQUESTS.parse(
    restGet(run, `repos/${repo}/pulls`, [
      ['state', 'open'],
      ['head', `${owner ?? ''}:${branch}`],
      ['per_page', '1'],
    ]),
  );
  return open[0]?.number ?? null;
}

const SEARCHED_PULL_REQUESTS = z.object({
  items: z.array(
    z.object({
      number: z.number().int().positive(),
      state: z.enum(['open', 'closed']),
      title: z.string(),
      pull_request: z.object({ merged_at: z.string().nullable() }),
    }),
  ),
});

/** Every pull request updated on or after the date (ISO day), newest first, any state; at most 100. */
export function pullRequestsSince(
  since: string,
  repo: string,
  run: GhCommandExecutor = execFileSync,
): ListedPullRequest[] {
  const found = SEARCHED_PULL_REQUESTS.parse(
    restGet(run, 'search/issues', [
      ['q', `repo:${repo} is:pr updated:>=${since}`],
      ['sort', 'created'],
      ['order', 'desc'],
      ['per_page', '100'],
    ]),
  );
  return found.items.map((item) => ({
    number: item.number,
    state: item.pull_request.merged_at === null ? item.state.toUpperCase() : 'MERGED',
    title: item.title,
    mergedAt: item.pull_request.merged_at,
  }));
}

/** The repository's `owner/repo`, from the checkout's GitHub remote, when the caller does not name it. */
export function currentRepo(run: GhCommandExecutor = execFileSync): string {
  return run('gh', ['api', 'repos/{owner}/{repo}', '--jq', '.full_name'], GH_EXEC_OPTIONS).trim();
}
