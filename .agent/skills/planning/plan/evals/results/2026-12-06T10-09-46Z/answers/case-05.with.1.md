The colleague is right to archive the plan, but I'd change the other two parts and add three steps they left out. Because nothing can be run here, this is the sequence I would carry out. Everything goes in one commit, so the pre-commit validators check the finished state.

## Order of work

**1. Write an ADR for the filter-vocabulary decision.**
This is a platform-integration plan, and the skill says such a plan can't close while a reusable decision exists only inside it. The Mechanism section is the only record of the rule that two later integrations must follow. Once the file is archived, the markdown-links validator treats it as non-live, so those integrations could no longer link to it.
- New file `docs/architecture/decisions/ADR-NNN-filter-vocabulary-from-api-schema.md`, using the next free number and the repo's ADR template.
  - Decision: the filter vocabulary is read from the API schema at build time and is never a hand-kept list.
  - Context: settled while delivering lesson filters.
  - Consequences: future integrations that filter on the API vocabulary must take it from the schema the same way.
- The ADR doesn't cite the plan by path, because the plan is about to move.

**2. Edit the plan's own text (`.agent/plans/delivery/lesson-filters.plan.md`), still at its current path.**
- Mechanism section: add `Recorded as [ADR-NNN](<relative path to the ADR>).` The section then points to the decision's permanent record.
- Frontmatter: change `status: ratified` to `status: archived`. The ratification stamp stays as it is.
- Run the consolidation workflow for completion and copy any other lessons into their permanent homes before the file goes non-live.

**3. Remove the link from the search plan (`.agent/plans/strategic/search.plan.md`).**
- Before: `Delivered through [lesson filters](../delivery/lesson-filters.plan.md).`
- After: `Delivered through the lesson-filters delivery plan (archived).`

This is plain text naming the archived plan, not a link to the new path. The markdown-links validator treats `**/archive/**` as non-live, so a link into the archive would be rejected at pre-commit. That rule is the reason the colleague's "point the link at the new path" fails.

**4. Update the count in the plans README (`.agent/plans/README.md`).**
- Before: `There are seven live delivery plans.`
- After: `There are six live delivery plans.`

The skill requires any count of the live set to be corrected in the same edit as the move, or the index is out of date the moment the plan leaves.

**5. Move the file.**
`git mv .agent/plans/delivery/lesson-filters.plan.md .agent/plans/delivery/archive/lesson-filters.plan.md`

The file is now one folder deeper, so I'd then fix any relative links inside it, including the ADR link from step 2 (`../` becomes `../../`). If `serves:` holds a path, I'd fix that too. Before committing I'd also search the repo for `lesson-filters.plan` and for `serves:` references. You told me the search plan is the only linking file, but a quick search costs little and catches references in plain text.

**6. Commit.**
The ADR, the plan edit and move, the search-plan edit and the README count all go in one commit. Pre-commit runs the plan estate validator and the markdown-links validator against that finished state.

**7. Update OAK-412 in Linear.**
Record the delivery on the ticket: completed 2026-12-06, the merged PRs, the owner's confirmation, and the archive commit. If the ticket isn't already closed, close it.

## The colleague's three suggestions

| Suggestion | Decision | Why |
|---|---|---|
| `git mv` into the archive folder | **Yes, but as step 5, not the whole job** | The criteria are proven and the owner has confirmed the plan is finished, so it should be archived. On its own the move would break the search-plan link (pre-commit fails), leave the README saying seven, and lose the vocabulary decision, which exists only in this plan. |
| Point the search-plan link at the new path | **No; change it to plain text** | The links validator treats archive paths as non-live and rejects links into them, even correct ones. |
| Add `delivered: 2026-12-05` to the frontmatter | **No; record it on OAK-412 instead** | Delivery state belongs in Linear, not in a repo field. Dates go on the ticket, not in the public plan. `status: archived` already shows the plan is finished. The date also looks wrong: the last PR merged this morning, and today is 2026-12-06. |

One thing may need the owner: if this repo's ADRs need owner acceptance before they count as settled, I'd ask for that on the ADR in the same PR. I wouldn't hold the archive back for a separate round.
