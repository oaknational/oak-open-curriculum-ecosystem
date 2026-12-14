I've read the plan skill's completion and frontmatter references. Archiving takes more than the `git mv` your colleague suggests, and I'd change two of their three steps.

## What I decide about each part of the suggestion

**1. "`git mv` it into the archive folder": yes, but as the last step.** Three things have to happen first:
- **Move the team's decision into an ADR (architecture decision record).** This is a platform-integration plan. The skill says such a plan can't close while a reusable architecture decision lives only in it, and it's only safe to archive when no decision lives solely there. The rule that "filter vocabulary is read from the API schema at build time, never a hand-kept list" is recorded only in the plan's Mechanism section, and two later integrations have to follow it. Once the plan is archived, nobody will find it there.
- **Set `status: archived`.** Archival records the outcome in the status field. Moving the file without changing it leaves a `ratified` plan sitting in `archive/`.
- **Fix the live count.** The README's "seven live delivery plans" becomes wrong the moment the file moves.

**2. "Point the link in the search plan at the new path": no.** The markdown-links validator treats `**/archive/**` as non-live. The old link breaks once the file moves, and a link to the archive path is refused as well, so the pre-commit hook would reject the commit either way. The rule is to turn inbound links into plain text that names the archived plan, before the archiving commit.

**3. "Add `delivered: 2026-12-05` to its frontmatter": no.**
- Delivery state is a Linear projection and never a repo field. The skill's test is: if it moves when the schedule moves, it lives in Linear.
- Plans are public and carry mechanism only. Dates and other internal details go on the linked ticket.
- The frontmatter contract is enforced by the validator, and `delivered` isn't in it.
- `status: archived` plus the archive location already tells readers it finished.
- The date itself looks wrong. You say the last pull request merged this morning, which is 2026-12-13, not 2026-12-05. I'd check with the owner which date is meant before writing either one anywhere.

The "so people can see it shipped" goal is met on OAK-412 instead (step 5).

## What I do, in order

**Step 0: check for other inbound links.** Before editing, I search the live plan tree (and the rest of the repo) for `lesson-filters.plan.md`. You named one inbound link, but the archive step breaks every link, so I confirm there are no others. Any I find get the same plain-text treatment as in step 2.

**Step 1: new ADR, using the repository's decision-record directory and its next free number.**
- Title: something like "Filter vocabulary is derived from the API schema at build time".
- Context: lesson filters needed a vocabulary of filter values.
- Decision: the vocabulary is read from the API schema at build time and is never a hand-kept list.
- Consequences: every later integration that exposes filters follows this rule, and a hand-kept list is a defect.
- Status: accepted. The decision was made by the team during the ratified work, so I'm recording it, not making it. The owner sees it in the PR.

**Step 2: edit `.agent/plans/delivery/lesson-filters.plan.md` in place, before the move.**
- Mechanism section: keep the reasoning, and add a sentence citing the record, e.g. "This choice is recorded as [ADR-NNN](…)."
- Frontmatter: change `status: ratified` to `status: archived`.
- Keep `ratified_by`, `ratified_date`, `ratified_where` and `tickets: [OAK-412]` as they are.
- Add no `delivered` field.

**Step 3: edit `.agent/plans/strategic/search.plan.md`.** Replace
`Delivered through [lesson filters](../delivery/lesson-filters.plan.md).`
with
`Delivered through the lesson filters delivery plan (archived).`
Optionally add a live link to the new ADR, since that is what future readers of the search plan actually need.

**Commit A:** the ADR, the plan edits and the link fix. The pre-commit validators pass because no link points into `archive/` and the plan is still at its live path.

**Step 4: the move and the count, together in Commit B.**
- Run `git mv .agent/plans/delivery/lesson-filters.plan.md .agent/plans/delivery/archive/lesson-filters.plan.md`.
- In `.agent/plans/README.md`, change `There are seven live delivery plans.` to `There are six live delivery plans.`

The count has to change in the same commit as the move, so the index is never wrong. The plan estate validator and the markdown-links validator run on this commit and should pass, because no live file links to the archived path.

**Step 5: update Linear ticket OAK-412.** This is where "it shipped" goes:
- the completion date, after confirming with the owner whether it's 2026-12-05 or 2026-12-13;
- the final pull request;
- a note that the plan is archived at its new path and its decision is recorded in ADR-NNN;
- the ticket moved to its done state.

**Step 6: conserve the learning.** Archiving a plan triggers the consolidation workflow. I run it so that any lessons from the plan's work are kept, not just its decision.
