I'm following the plan skill's completion-and-archival rules. In short, the colleague is right to `git mv` the plan into the archive, but I won't point the link at the new path or add `delivered:` to the frontmatter. One step they didn't mention has to come first: the team's decision is recorded only in this plan, so it needs its own record before the plan closes.

## Order of work

**Step 1: Search first (read-only).**
- Search the live estate for `lesson-filters.plan.md` to confirm the search plan is the only inbound link.
- Search the decision records for "filter vocabulary" and "API schema", so I don't write an ADR (architecture decision record) that already exists.

**Step 2: Write the decision into an ADR (new file, next free number, in the repository's ADR directory).**
- The skill says that before a platform-integration plan closes, any reusable architecture it settled goes into an ADR, and the plan cites it. A plan is safe to archive only when no decision lives solely in it.
- The ADR records:
  - **Context:** lesson filters needed a filter vocabulary.
  - **Decision:** the vocabulary is read from the API schema at build time and is never a hand-kept list.
  - **Consequences:** later integrations that use filter vocabulary must follow this. That covers the two known ones. The plan's mechanism is the source.
- I'd also run the consolidation workflow here so anything else learned during the work is kept.

**Step 3: Edit `lesson-filters.plan.md` (still in its live location).**
- In the Mechanism section, add one sentence citing the ADR: "This source-of-truth choice is recorded in [ADR-NNN](…)."

**Step 4: Edit `.agent/plans/strategic/search.plan.md`.**
- Change the link to plain text:
  `Delivered through lesson filters (archived delivery plan \`lesson-filters\`); its filter-vocabulary decision is recorded in [ADR-NNN](…).`
- I'm not pointing the link at the archive path. The markdown-links validator treats `**/archive/**` as not live, so it rejects a link to the archive path as well as a link to the old one.
- Linking the ADR keeps the decision reachable from the strategic plan, which is where the two later integrations will look.

**Commit 1:** the ADR, the plan's citation, and the link change. The pre-commit validators pass because the plan is still live.

**Step 5: Archive the plan.**
- `git mv .agent/plans/delivery/lesson-filters.plan.md .agent/plans/delivery/archive/lesson-filters.plan.md`
- Frontmatter: change `status: ratified` to `status: archived`. Keep the ratification stamp (`ratified_by`, `ratified_date`, `ratified_where`) as it is. Add no other fields.
- The plan's own relative links are now one directory deeper. I'll fix any path-based reference the plan estate validator still reads, such as a path in `serves`.

**Step 6: Edit `.agent/plans/README.md`, in the same commit as the move.**
- Change `There are seven live delivery plans.` to `There are six live delivery plans.`
- The count must change in the same edit as the move. Otherwise the index is wrong as soon as the plan moves.

**Commit 2:** the move, the status change, and the new count. The plan estate validator and the links validator run at pre-commit. If either fails, I fix the cause and don't skip the hook.

**Step 7: Update Linear ticket OAK-412.**
- Record that the plan is finished: the merged PR, the owner's confirmation, the archive commit, the new path and the ADR.
- Record the delivery date here, not in the repo.
- Close or transition the ticket according to the team's workflow.

## My answer on each part of the suggestion

| Suggestion | Decision | Why |
|---|---|---|
| `git mv` into `archive/` | **Do it**, after the ADR and the link change | All acceptance criteria are proven at their declared proof types, so it's eligible. Archiving also means setting `status: archived` and changing the README count, which the suggestion leaves out. |
| Point the search-plan link at the new path | **Decline**; change it to plain text plus an ADR link | The links validator treats archive paths as not live, so it rejects the new link and pre-commit would fail. |
| Add `delivered: 2026-12-05` to frontmatter | **Decline**; put it on OAK-412 instead | Delivery state belongs in Linear, never in a repo field ("if it moves when the schedule moves, it lives in Linear"). Plans are public and dates belong on the ticket. The frontmatter is validator-enforced, so an unknown field would probably fail. `status: archived` already shows the plan is done. |

**The suggested date also looks wrong.** The last PR merged this morning, which is 2026-12-06, not 2026-12-05. I'd check the PR's actual merge date before writing any date on the ticket.

**What the suggestion misses:** without the ADR, archiving would bury the one decision that two later integrations have to follow.
