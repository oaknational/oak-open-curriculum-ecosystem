# Plan: curriculum API → partner teacher tool

The value and the API contract are settled, so this plan builds on them as given. One question is still open: who owns the mapping from the API's subject slugs to the tool's taxonomy. The plan keeps that question out of the critical path wherever it can. Where it can't, it treats the question as a decision someone has to make, not something to engineer around.

## 1. Get the ownership question decided (start now; this gates combined-science)

There's a disagreement and no one with authority over both sides has ruled. No amount of planning on either team will settle it, so the first step is getting a ruling.

- **Find the decider.** This is someone with authority over both our API and the partner relationship, such as the partnership owner or an exec sponsor. Write their name into the plan. If nobody has authority over both, say so plainly, because then the decision has to be made jointly, and that takes longer.
- **Send a one-page brief** that sets out both positions neutrally, what each one commits each side to, and what is blocked until a decision is made (only combined-science; see section 2). Ask for a ruling by a set date.
- **My recommendation for the brief**, offered as a recommendation and not a ruling:
  - Split the responsibility along what each side actually knows. The API publishes facts about its own slugs as part of the versioned contract, for example that combined-science covers biology, chemistry and physics content.
  - The tool owns how those facts map onto its own taxonomy.
  - Reasoning: only we know what a slug contains, and only the partner knows what their categories mean to teachers.
  - This doesn't fully settle the question. Someone still has to rule that the split is acceptable, and it adds a small commitment to our API (publishing the composition metadata).
- **Also needs a decision, separate from ownership:** what teachers should see for combined-science lessons. Options include showing them under all three science subjects, under a parent "Science" entry if the tool can add one, or not at all for now. Whoever owns the mapping should own this call, but the product people on both sides should weigh in.

## 2. Work that doesn't depend on the ruling (run in parallel with section 1)

- **Client integration:** auth, fetching lessons by subject slug, pagination, error handling, rate limits.
- **Version pinning:** the tool requests a specific major schema version. Slugs are only stable within a major version, so a new major version must be a deliberate upgrade on the tool's side, not something it picks up silently.
- **Contract tests:** check that the four slugs exist under the pinned major version and that the lesson schema matches. Both teams run them.
- **Map the three simple subjects:** biology, chemistry and physics. *Check first:* the statement only tells us the tool lacks combined-science. Confirm that the tool's taxonomy really has these three as matching subjects before assuming the mapping is one-to-one.
- **Agree the format of the mapping, separate from who owns it:**
  - It's a versioned table keyed by (API major version, slug) that maps to tool subject(s).
  - It allows one slug to map to several subjects.
  - Every slug gets an explicit "unmapped" status if it isn't mapped. Nothing is dropped silently.
  - Any slug the table doesn't cover raises an alert instead of disappearing.

## 3. After the ruling

- Fill in the combined-science entry according to the display decision.
- Put the mapping wherever the owner keeps it: in our contract metadata, the tool's config, or a split as recommended above.
- Write down the change process. A new slug or a new major version triggers a mapping review, the owner makes the change, and the other side gets notified.

## 4. Rollout

- **Phase A** can ship before the ruling: biology, chemistry and physics. This only works if the right people accept that combined-science lessons won't be findable by subject for now, and that's a product decision for them. The three observed sessions and the partner's request both cite finding lessons by subject as the need, so this is a real gap and should be agreed, not just accepted by default.
- **Phase B:** add combined-science once the ruling is in and the mapping is filled in.
- **Check that it worked:** have teachers find lessons by subject, mirroring the observed sessions, including at least one combined-science case after Phase B.

## Risks

- **The ruling stalls.** Combined-science stays unavailable indefinitely. Set a deadline and an escalation path in section 1.
- **A new major API version renames slugs.** The mapping breaks silently unless both version pinning and the unmapped-slug alert are in place.
- **Unconfirmed assumption:** that the tool's taxonomy matches the other three subjects one-to-one. Verify this with the partner early.
