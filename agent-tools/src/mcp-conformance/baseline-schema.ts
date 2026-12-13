/**
 * The committed-baseline schema family for `agent-tools mcp-conformance`
 * (MCP-189): the expected-check discriminated union and the baseline
 * document schema. Split from `types.ts` (which keeps the vendor report
 * schemas and the wrapper's own output shapes) so each boundary concern
 * stays one readable module.
 */
import { typeSafeKeys } from '@oaknational/type-helpers';
import { z } from 'zod';

import { mcpjamOutcomeSchema, mcpjamSkipReasonSchema } from './report-schema.js';
import {
  conformanceModeSchema,
  conformanceSuiteSchema,
  mcpProtocolVersionSchema,
} from './types.js';

/**
 * Expected terminal state for one check id. An expected failure states
 * exactly one of two things. `errorIncludes` pins a fragment of the error
 * text, so a failure of another shape diverges: an expected failure with
 * nothing stated would let any failure pass, which is exactly the masking
 * that the ticket's "named verdicts" bar exists to prevent. `errorUnpinned`
 * instead states why the failure's text is not the target's to pin (it
 * comes from a third party, such as an identity provider's hosted sign-in
 * page or the network edge in front of it): any failure of that check then
 * matches, and the exception is named and reasoned in the baseline, never
 * silent. A pass or a skip of that check still diverges. `reasonIncludes` is the
 * skip arm's twin: an expected skip without a pinned reason would let a
 * broken-prerequisite skip read as the applicability skip that was
 * baselined — the same masking, on the skip axis. The skip arm also pins
 * the vendor's structured `skipReason`, so that masking is refused by type
 * and not only by a text fragment. `pending: true` marks a check the
 * vendor runs but does not score: while the run marks it pending too, its
 * drift is reported, never failed; a mark on one side only fails.
 */
// Trimmed-non-empty, not just non-empty: `" "` pins no shape, and
// `observed.includes(" ")` matches nearly any message — the same masking a
// missing fragment would cause, one space wide.
const pinnedFragment = (label: string) =>
  z.string().refine((fragment) => fragment.trim().length > 0, {
    error: `${label} must contain a non-whitespace fragment`,
  });

const pendingMark = z.literal(true).optional();

// A plain union, not a discriminated one: the two `fail` shapes share the
// status value, and each object is strict, so exactly one shape matches.
const expectedCheckSchema = z.union([
  z.object({ status: z.literal('pass'), pending: pendingMark }).strict(),
  z
    .object({
      status: z.literal('skip'),
      skipReason: mcpjamSkipReasonSchema,
      reasonIncludes: pinnedFragment('reasonIncludes'),
      pending: pendingMark,
    })
    .strict(),
  z
    .object({
      status: z.literal('fail'),
      errorIncludes: pinnedFragment('errorIncludes'),
      pending: pendingMark,
    })
    .strict(),
  z
    .object({
      status: z.literal('fail'),
      errorUnpinned: pinnedFragment('errorUnpinned'),
      pending: pendingMark,
    })
    .strict(),
]);

/**
 * The conformance profile a baseline was seeded under. `null` states that
 * the suite carries no profile (oauth and apps at the time of writing), so
 * a profile arriving is drift too.
 */
const profilePinSchema = z
  .object({
    profileId: z.string().min(1),
    profileVersion: z.string().min(1),
    manifestDigest: z.string().min(1),
  })
  .strict()
  .nullable();

/**
 * A committed baseline: the exact expected outcome of one (suite, protocol
 * revision, mode) run, the revision `null` for a run at the vendor's default.
 * Self-describing so a future drift adjudication can see what the
 * baseline was true OF: the baseline format version, the mcpjam version
 * and date observed at seeding, the server version it was seeded against, and any named residual masking window the
 * expectations cannot close (with its cover). It pins the vendor's run
 * outcome and conformance profile as well as each check. Baselines are
 * target-agnostic — they never embed a deployment URL, and comparison
 * ignores environment-varying report fields (`target`, durations).
 */
export const baselineSchema = z
  .object({
    schema_version: z.literal('2.0.0'),
    suite: conformanceSuiteSchema,
    protocol_version: mcpProtocolVersionSchema.nullable(),
    mode: conformanceModeSchema,
    seeded: z
      .object({
        date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/u),
        mcpjam_version: z.string().min(1),
        // The server build the baseline is true of, as the seed run read it.
        server_version: z.string().min(1),
      })
      .strict(),
    residual_masking: z.string().optional(),
    expected_outcome: mcpjamOutcomeSchema,
    profile: profilePinSchema,
    // partialRecord: statically Partial<Record<...>> — most check-id strings
    // are NOT keys, and the comparator's absent-key guard must be justified
    // by the type, not merely tolerated. Runtime-identical to z.record for a
    // non-enum key (verified against the pinned zod 4.4.x source). The
    // refine rejects an EMPTY expectation set: it has no verdict semantics,
    // and paired with an empty run it would pass vacuously.
    expected: z
      .partialRecord(z.string().min(1), expectedCheckSchema)
      .refine((expected) => typeSafeKeys(expected).length > 0, {
        error: 'a baseline must pin at least one expected check',
      }),
  })
  .strict();

export type ExpectedCheck = z.infer<typeof expectedCheckSchema>;

/** What an expected failure pins: a fragment of its text, or the reason it pins none. */
export function describeExpectedFailure(
  expected: Extract<ExpectedCheck, { status: 'fail' }>,
): string {
  return 'errorUnpinned' in expected
    ? `with its text unpinned (${expected.errorUnpinned})`
    : `containing "${expected.errorIncludes}"`;
}
export type Baseline = z.infer<typeof baselineSchema>;
export type ProfilePin = z.infer<typeof profilePinSchema>;
