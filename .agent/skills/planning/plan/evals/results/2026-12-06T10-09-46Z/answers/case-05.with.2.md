I couldn't run anything, so this is the sequence I would carry out, worked out from the plan skill's rules on completion and archiving. None of it has been executed or checked by the validators.

## What I decide about each part of the suggestion

| Suggestion | Decision | Why |
|---|---|---|
| `git mv` it into `archive/` | **Accept, but it's the last step, not the only one** | A plan moves to `archive/` when it's complete, so the move is right. But this is a platform-integration plan, and it holds a decision nowhere else records. That decision has to go into an ADR first. A plan is only safe to archive once no decision lives only inside it. |
| Point the search plan's link at the archive path | **Reject: change it to plain text instead** | The markdown-links validator treats `**/archive/**` as not live. A link to the archive path is refused just like the broken old path, so pre-commit would fail. The skill's rule is to turn inbound links into plain text naming the archived plan, before the archiving commit. |
| Add `delivered: 2026-12-05` to the frontmatter | **Reject: put it on OAK-412** | Delivery state comes from Linear and is never a repo field. Plans are public and hold mechanism only, so dates belong on the ticket. The plan records its outcome with `status: archived`. |

The date also looks wrong. Today is 2026-12-06 and the last pull request merged this morning, so the completion date is 2026-12-06, not 12-05. I'd check that with the colleague before writing anything.

They also missed one thing: `.agent/plans/README.md` says "seven live delivery plans". After the move that's six, and the count has to be fixed in the same edit as the move.

## The steps, in order

**0. Search for every inbound reference (read-only).**
- Search `.agent/` for `lesson-filters.plan.md` and `lesson-filters`, covering `serves:`, `depends_on:` and body links.
- The brief names one inbound link, but I'd confirm there are no others, since pre-commit would fail on any I missed.
- Also search the ADR records for "filter vocabulary" in case an ADR already covers the decision.

**Commit 1: move the decision into an ADR and remove the link (the plan stays live).**

1. **New ADR** `ADR-NNN-filter-vocabulary-derived-from-api-schema.md` (next free number):
   - **Context:** lesson filters need a controlled vocabulary.
   - **Decision:** the filter vocabulary is read from the API schema at build time and is never a hand-kept list.
   - **Consequences:** later integrations that filter on the same vocabulary must read it from the schema too. (The team expects two.)
   - The ADR does **not** cite the plan. Permanent docs cite ADRs, never plan nodes.
   - The decision was the team's, so the ADR's status follows the repo's ADR acceptance process. I wouldn't mark it accepted on my own authority.
2. **`.agent/plans/delivery/lesson-filters.plan.md`, Mechanism section:** keep the paragraph and add: `This decision is recorded in [ADR-NNN](../../…/ADR-NNN-filter-vocabulary-derived-from-api-schema.md).` The plan cites the ADR, not the other way round.
3. **`.agent/plans/strategic/search.plan.md`:** replace
   `Delivered through [lesson filters](../delivery/lesson-filters.plan.md).`
   with
   `Delivered through the lesson-filters delivery plan (archived); its filter-vocabulary decision is recorded in [ADR-NNN](…/ADR-NNN-filter-vocabulary-derived-from-api-schema.md).`
   This drops the link to the plan but still gives readers a live link to what lasts.

Pre-commit validators pass at this point: the plan is still at its live path, and the new link points to a live ADR.

**Commit 2: archive the plan and update the count.**

4. **Plan frontmatter:** `status: ratified` → `status: archived`. Leave the ratification fields (`ratified_by`, `ratified_date`, `ratified_where`) as they are, and add no `delivered` field.
5. **Move the file:** `git mv .agent/plans/delivery/lesson-filters.plan.md .agent/plans/delivery/archive/lesson-filters.plan.md`. Check its relative links (to its strategic plan and the ADR) still resolve from one directory deeper and fix any that don't. Links out of an archived file are allowed; only links into one are refused.
6. **`.agent/plans/README.md`:** `There are seven live delivery plans.` → `There are six live delivery plans.` (in this same commit).
7. Run the consolidation workflow, which the skill ties to archiving, so lessons from the work are kept and not just filed away.

Pre-commit validators: the estate validator sees `status: archived` under `archive/`, and the links validator finds no live inbound links to an archived path.

**Step 8: Linear (OAK-412).**
- Record the completion date there, after confirming it (most likely 2026-12-06).
- Set the ticket to Done if it isn't already.
- Add a note: plan archived, decision recorded in ADR-NNN.

That ticket is where people should look to see that it shipped.
