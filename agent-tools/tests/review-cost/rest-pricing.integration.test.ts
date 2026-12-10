import { describe, expect, it } from 'vitest';

import type { DiffStat } from '../../src/review-cost/measure.js';
import { readLiveHarvest } from '../../src/review-cost/harvest.js';
import { priceLiveHarvest } from '../../src/review-cost/price.js';
import pr1112 from './fixtures/pr-1112-rest.json' with { type: 'json' };
import pr1199 from './fixtures/pr-1199-rest.json' with { type: 'json' };
import pr1207 from './fixtures/pr-1207-rest.json' with { type: 'json' };
import { recordedAnswers, replayGh } from './rest-replay.js';

/**
 * The gate reads a pull request through GitHub's REST API, which every session
 * class reaches. Before it did, it read GraphQL, and the review-cost ledger
 * (`.agent/memory/operational/review-cost-ledger.md`) holds what that read
 * priced: the rows below, surveyed after each pull request merged. Each
 * recording here is the REST read of the same pull request (no review or
 * comment was added after the row), with the diffs local git gave for the
 * pushes the gate measures (`fixtures/README.md`). Read through REST, each
 * must price as the ledger says GraphQL priced it.
 */

interface Recording {
  readonly requests: unknown;
  readonly diffs: Readonly<Record<string, DiffStat>>;
}

const LEDGER = [
  { number: 1112, recording: pr1112, rounds: 2, settlementCost: 31.23, verdict: 'warn' },
  { number: 1199, recording: pr1199, rounds: 2, settlementCost: 144.03, verdict: 'exhausted' },
  { number: 1207, recording: pr1207, rounds: 2, settlementCost: 19.45, verdict: 'within' },
] as const;

const recordedDiff =
  (recording: Recording) =>
  (from: string, to: string): DiffStat => {
    const stat = recording.diffs[`${from}..${to}`];
    if (stat === undefined) {
      throw new Error(`the recording holds no diff ${from}..${to}`);
    }
    return stat;
  };

describe('review-cost read through REST prices as the ledger says GraphQL priced it', () => {
  it.each(LEDGER)(
    'prices oaknational#$number at $settlementCost over $rounds rounds',
    ({ number, recording, rounds, settlementCost, verdict }) => {
      const live = readLiveHarvest({
        number,
        repo: 'oaknational/oak-open-curriculum-ecosystem',
        run: replayGh(recordedAnswers(recording.requests)),
      });

      const { report } = priceLiveHarvest({
        live,
        expectedReviewers: [],
        diff: recordedDiff(recording),
      });

      expect(report.rounds).toHaveLength(rounds);
      expect(report.total).toBe(settlementCost);
      expect(report.verdict).toBe(verdict);
    },
  );
});
