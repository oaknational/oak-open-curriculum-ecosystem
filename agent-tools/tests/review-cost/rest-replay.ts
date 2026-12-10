import { typeSafeEntries } from '@oaknational/type-helpers';
import { z } from 'zod';

import type { GhCommandExecutor } from '../../src/pr-watch/gh.js';

/** The key of one `gh api -X GET <path> -f key=value …` read: its path, then its query. */
export function requestKey(args: readonly string[]): string {
  const [, , , path, ...rest] = args;
  const params = rest.filter((_arg, index) => index % 2 === 1);
  return params.length === 0 ? (path ?? '') : `${path ?? ''}?${params.join('&')}`;
}

/** A recording's `requests` object, each read's key to GitHub's answer. */
export const recordedAnswers = (requests: unknown): ReadonlyMap<string, unknown> =>
  new Map(typeSafeEntries(z.record(z.string(), z.unknown()).parse(requests)));

/**
 * A `gh` that answers each read from a recording, as GitHub answered it. A read
 * the recording does not hold fails the test, so a harvest that asks for more
 * than it did when the recording was made is seen.
 */
export const replayGh =
  (answers: ReadonlyMap<string, unknown>): GhCommandExecutor =>
  (_file, args) => {
    const key = requestKey(args);
    if (!answers.has(key)) {
      throw new Error(`the recording holds no answer to ${key}`);
    }
    return JSON.stringify(answers.get(key));
  };
