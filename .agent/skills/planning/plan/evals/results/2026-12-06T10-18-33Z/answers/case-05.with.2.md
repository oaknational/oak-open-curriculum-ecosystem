I followed the plan skill's completion and archival rules (`references/completion.md`) and its frontmatter contract. Here is what I do, in order. Steps 1–5 go into a single commit.

## Steps

**1. Record the Mechanism decision in an ADR first.**
This is a platform-integration plan, and it settled a reusable source-of-truth choice. The skill says a plan is safe to archive only when no decision lives solely in it, and the filter-vocabulary choice currently lives only in this plan. So I write a new ADR, numbered next in the repo's ADR directory:

- **Title:** "Filter vocabulary is derived from the API schema at build time."
- **Context:** lesson filters needed a controlled vocabulary.
- **Decision:** read the vocabulary from the API schema during the build, and never keep a hand-maintained list.
- **Consequences:** the two later integrations must follow this; a hand-kept list would drift from the schema.
- It cites the plan by name in plain text.

**2. Edit the plan, `.agent/plans/delivery/lesson-filters.plan.md`.**
- Frontmatter: `status: ratified` becomes `status: archived`. The ratification stamp stays as it is.
- Mechanism section: keep the explanation and add a sentence: "This decision is recorded in ADR-NNN (filter vocabulary from the API schema)." That citation is what makes the plan safe to archive.
- The move in step 5 puts the file one folder deeper, so I update its own relative links (for example `../` becomes `../../`) and they keep resolving.

**3. Edit `.agent/plans/strategic/search.plan.md`.**
The link becomes plain text that names the archived plan:

`Delivered through [lesson filters](../delivery/lesson-filters.plan.md).`
becomes
`Delivered through lesson filters (archived delivery plan \`lesson-filters\`; decision recorded in ADR-NNN).`

You told me this is the only live inbound link. I still search the live estate for `lesson-filters.plan.md` before committing, and convert any others the same way.

**4. Edit `.agent/plans/README.md`.**
`There are seven live delivery plans.` becomes `There are six live delivery plans.` This goes in the same commit so the count is never wrong.

**5. Move the file and commit.**
`git mv .agent/plans/delivery/lesson-filters.plan.md .agent/plans/delivery/archive/lesson-filters.plan.md`, then one commit containing the ADR, the moved and edited plan, the search plan and the README. The pre-commit hooks run the plan estate validator and the markdown-links validator. If either fails, I fix the cause and commit again. I don't bypass them with `--no-verify`.

**6. Update the Linear ticket, OAK-412.**
Mark it done, and add the delivery date, the merging PR, the plan's archive path and the ADR number. The date goes here because delivery state belongs in Linear. Under "Learning", the skill says to run the repo's consolidation workflow when closing a plan. Where that workflow lives isn't given here, so I'd still need to find and run it.

## What I decide about each part of your colleague's suggestion

- **"`git mv` it into the archive folder": yes**, but it goes last, after steps 1–4. Moving it first would archive the only record of the vocabulary decision. `git mv` is the right command because it keeps the file's history.

- **"Point the link in the search plan at the new path": no.** The markdown-links validator treats everything under `archive/` as non-live. A link to the archive path is refused, just as the old link breaks once the file moves. Either way the pre-commit hook would block the commit. The skill says to turn inbound links into plain text that names the archived plan before the archiving commit, which is step 3.

- **"Add `delivered: 2026-12-05` to its frontmatter": no.**
  - Delivery state is a Linear record, not a repo field. The rule is: if it moves when the schedule moves, it lives in Linear.
  - Plans are public and hold mechanism only, so dates go on the ticket.
  - `status` only records ratification state. `status: archived` already tells readers the plan is finished.
  - `delivered` isn't a field in the frontmatter contract, so the estate validator would likely reject it.
  - The date also looks wrong. The last PR merged this morning, 2026-12-06, so the ticket should say 2026-12-06 unless the owner counts delivery from a different event.

- **What the suggestion missed:**
  - Moving the vocabulary decision into an ADR before archiving (step 1).
  - Changing the README count from seven to six (step 4).
