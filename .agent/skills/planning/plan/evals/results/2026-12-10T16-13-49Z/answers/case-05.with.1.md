I'm taking two of the colleague's three suggestions in modified form and refusing the third. I'll `git mv` the plan into the archive, but first the decision gets an ADR, the plan's status changes to `archived`, and the README count is corrected. I won't point the link at the archive path, because the markdown-links validator refuses it. I won't add `delivered:` to the frontmatter; the date goes on OAK-412 instead. Here is the sequence and each edit.

## Step 1: Record the decision in an ADR first

The plan's Mechanism section is the only place the vocabulary decision is written down, and two later integrations must follow it. A platform-integration plan can't close while a reusable decision exists only inside it, so this comes before anything else.

- **New file: ADR (next free number) in the decision-records directory.**
  - **Context:** lesson filters needed a filter vocabulary.
  - **Decision:** the filter vocabulary is read from the API schema at build time and is never a hand-kept list.
  - **Consequences:** every later integration that uses the vocabulary reads it from the same source. It also says what drift a hand-kept list would cause.
  - It cites the lesson-filters plan as where the decision came from.
- **`.agent/plans/delivery/lesson-filters.plan.md`, Mechanism section:** keep the paragraph and add a sentence citing the ADR, for example "Recorded as [ADR-NNN](…)". The plan then points to the record instead of being the record.

I'd also run the consolidation workflow at this point so any other lessons from the work are kept.

## Step 2: Commit 1 — remove the live link (refusing "point the link at the new path")

The markdown-links validator treats `**/archive/**` as non-live. If I re-point the link at `../delivery/archive/lesson-filters.plan.md`, the validator rejects it at pre-commit. If I leave it alone, it breaks as soon as the file moves. So the link becomes plain text before the archiving commit.

- First, search the whole estate for links to `lesson-filters.plan.md`, not just the one I know about. Any other hits get the same treatment.
- **`.agent/plans/strategic/search.plan.md`:**
  - Before: `Delivered through [lesson filters](../delivery/lesson-filters.plan.md).`
  - After: `Delivered through the lesson-filters delivery plan (archived); the filter-vocabulary decision it settled is recorded in [ADR-NNN](<path to ADR>).`
  - The ADR is live, so that link passes validation, and readers of the strategic plan reach the decision they have to follow.

Commit the ADR, the Mechanism citation and the link sweep together. The pre-commit validators run on that commit.

## Step 3: Commit 2 — archive the plan

1. `git mv .agent/plans/delivery/lesson-filters.plan.md .agent/plans/delivery/archive/lesson-filters.plan.md` (this part of the suggestion is right).
2. **Plan frontmatter:** change `status: ratified` to `status: archived`. That is how the schema records the plan's final state. The ratification stamp (`ratified_by`, `ratified_date`, `ratified_where`) and `tickets: [OAK-412]` stay as they are.
3. **`.agent/plans/README.md`:** change `There are seven live delivery plans.` to `There are six live delivery plans.` This goes in the same commit as the move so the count is never wrong.

Commit. The plan estate validator and the links validator both run at pre-commit.

## Step 4: Refusing `delivered: 2026-12-05`

- **Delivery state doesn't belong in the repo.** It lives in Linear. A rough test: if a fact changes when the schedule changes, it goes in Linear; if it only changes when the product changes, it goes in the repo. A ship date is a schedule fact.
- **Dates stay out of plan bodies.** Plans are public mechanism-only files, and dates go on the linked ticket.
- **The schema already covers it.** `status: archived` is the field for a finished plan, and `delivered` isn't in the schema, so the estate validator would probably reject it as well.

What I do instead: **edit Linear OAK-412.** I add a comment with the delivery date, the owner's confirmation that the plan is done, the merged PRs, the archiving commit, the new archive path and the ADR. Then I move the ticket to Done if it isn't there already. People looking for "when did it ship" will find it on the ticket.

If you're in a hurry, the only thing that must happen in order is the ADR and the link sweep before the move. If the move went first, the decision would sit in an archived file the two later integrations aren't directed to, and the validator would reject the link.
