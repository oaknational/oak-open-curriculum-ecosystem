import { z } from 'zod';

import { GH_EXEC_OPTIONS, type GhCommandExecutor } from '../pr-watch/gh.js';

/** The `gh api` reads of GitHub's REST API that review-cost makes. */

const PER_PAGE = 100;

/** Ten pages (a thousand items) is the most read; GitHub serves at most 250 commits. */
const MAX_PAGES = 10;

/** One `gh api` GET of a REST path, its parameters sent as the query string. */
export function restGet(
  run: GhCommandExecutor,
  path: string,
  params: readonly (readonly [string, string])[] = [],
): unknown {
  const fields = params.flatMap(([key, value]) => ['-f', `${key}=${value}`]);
  return JSON.parse(run('gh', ['api', '-X', 'GET', path, ...fields], GH_EXEC_OPTIONS));
}

interface PagedRead<T extends z.ZodType> {
  readonly path: string;
  readonly item: T;
  /** Parameters sent with every page, before the paging ones. */
  readonly params?: readonly (readonly [string, string])[];
}

/** Every item of a paged REST list: page after page until a short one. */
export function readPages<T extends z.ZodType>(
  run: GhCommandExecutor,
  { path, item, params = [] }: PagedRead<T>,
): z.infer<T>[] {
  const items: z.infer<T>[] = [];
  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const batch = z
      .array(item)
      .parse(
        restGet(run, path, [...params, ['per_page', String(PER_PAGE)], ['page', String(page)]]),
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
