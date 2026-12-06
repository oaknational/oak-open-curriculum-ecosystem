I'd do this in two commits, plus one update to OAK-412. I accept the colleague's `git mv`. I decline the other two suggestions and do something else in their place.

## On the colleague's suggestion

| Suggestion | Decision | Why |
|---|---|---|
| `git mv` into `archive/` | **Accept**, with `status: archived` in the same commit and only after the steps below | Every acceptance criterion is proven at its declared proof type, so the plan is complete. Archiving means moving the file and recording its status. |
| Point the search-plan link at the archive path | **Decline**. Turn the link into plain text instead | The markdown-links validator treats `**/archive/**` as not live. It breaks the old link and it also refuses a link that points into the archive. The pre-commit hook would block this edit. |
| Add `delivered: 2026-12-05` to the frontmatter | **Decline**. Put the date on OAK-412 instead | In this estate, delivery state belongs in Linear, never in a repo field. The rule is: if it changes when the schedule changes, it goes in Linear. Plans are public and record mechanism only, so dates go on the ticket. The field isn't in the plan-node schema either, so the estate validator would probably reject it. **The date is also wrong:** the last PR merged this morning, which is 2026-12-06, not 12-05. |

The colleague also missed something more important. This is a platform-integration plan, and its Mechanism section is the only record of a reusable decision: the filter vocabulary is read from the API schema at build time and never kept as a hand-written list. Two later integrations have to follow that rule. The skill says a plan like this can't close while a decision lives only in it. That decision has to go into an ADR first.

## Steps, in order

**1. Check what will move or break.** These are read-only checks:
- Search for `lesson-filters.plan.md` across the repo to confirm the search plan really is the only live link. Also search for "lesson filters" in plain text.
- Read the plan's `## Review dispositions` section, if it has one. Any row still open goes to OAK-412 or to the plan it belongs to, so nothing is left behind in the archive.
- Find the next free number in the repo's ADR directory.

**2. Write the ADR.** This is a new file in the ADR directory:
- **Title:** Filter vocabulary is derived from the API schema at build time.
- **Context:** Lesson filters needed a list of allowed filter values. A hand-kept list drifts away from the API.
- **Decision:** The vocabulary is read from the API schema at build time and is never a hand-kept list.
- **Consequences:** Every later integration that exposes API-defined filters follows this rule. Changes to the API schema reach the filters through the build.
- **Status:** accepted, recording the team's decision. If the repo's ADR process needs owner sign-off, I get it before step 5.

**3. Edit `lesson-filters.plan.md`**, while it's still in its live location. In the Mechanism section, after the decision sentence, I add:
`This decision is recorded in [ADR-NNN](<relative path to the ADR>).`

**4. Edit `.agent/plans/strategic/search.plan.md`.** Change
`Delivered through [lesson filters](../delivery/lesson-filters.plan.md).`
to
`Delivered through the lesson-filters delivery plan (archived); its filter-vocabulary rule is [ADR-NNN](<relative path to the ADR>).`
The ADR is live, so a link to it passes the validator. Strategic readers also get pointed to the rule that later integrations need.

**Commit 1:** the ADR, the plan citing it, and the plain-text link in the search plan. Everything is still live, so both validators should pass. The skill says inbound links must be cleared *before* the archiving commit.

**5. Archive the plan.**
- In the plan's frontmatter, change `status: ratified` to `status: archived`. I leave the ratification stamp alone and add no `delivered` field.
- Run `git mv .agent/plans/delivery/lesson-filters.plan.md .agent/plans/delivery/archive/lesson-filters.plan.md`.
- The plan's own relative links, like `../strategic/search.plan.md`, gain a directory level when the file moves. If the estate validator checks the `serves` path from the archive location, I fix those paths to `../../`.

**6. Edit `.agent/plans/README.md`.** Change
`There are seven live delivery plans.`
to
`There are six live delivery plans.`
This goes in the same commit as the move, because the count is wrong as soon as the plan moves.

**Commit 2:** the status change, the move and the README count. The pre-commit validators run on it. If either one fails, I fix the cause and never bypass the hook.

**7. Update Linear OAK-412.** I add a closing comment with the delivery date (2026-12-06, checked against the final PR's merge time), links to the final PR, the archived plan path and the new ADR. Then I move the ticket to its done state. That's where "people can see it shipped" belongs.

**8. Conserve the learning.** I run the estate's consolidation workflow, which archival points to. The one item worth carrying forward is that platform-integration plans need their reusable decisions moved into an ADR before they close. Nobody had planned for that on this plan.

I couldn't run anything here, so none of this has been checked against the validators yet. The ADR directory, its number and the plan's exact Mechanism wording all still need to be filled in from the repo.
