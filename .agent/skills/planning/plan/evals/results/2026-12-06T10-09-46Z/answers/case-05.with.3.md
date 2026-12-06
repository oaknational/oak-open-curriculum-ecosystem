The colleague's plan needs three changes. Before anything moves, the filter-vocabulary decision has to be recorded in an ADR. The link in the search plan can't be pointed at the archive path. And the `delivered:` field shouldn't be added at all. Here is the sequence, all in one commit except step 7, which happens in Linear.

## Steps, in order

**1. Write the decision up as an ADR.** For a platform-integration plan, the skill requires any reusable decision it settled to be recorded in an ADR before the plan closes. The Mechanism section is currently the only record of a rule two later integrations must follow. If it is only in an archived plan, those integrations will never be pointed to it.

- **File:** a new ADR in the repo's ADR directory, using the next free number, e.g. `ADR-NNN-filter-vocabulary-from-api-schema.md`.
- **Decision:** the lesson-filter vocabulary is read from the API schema at build time and is never a hand-kept list. Integrations that consume filters must use the same source.
- **Consequences:** two named kinds of future integration must follow it. No hand-maintained vocabulary files.
- **No link back to the plan.** Permanent documents cite other permanent records, never plan nodes, because plans can be archived or renamed. Describe the mechanism in the ADR itself.
- If this repo's ADR process needs the owner to accept an ADR, I ask for that. I don't stamp it myself.

**2. Edit the plan itself** (`.agent/plans/delivery/lesson-filters.plan.md`, still at its live path):
- **Frontmatter:** change `status: ratified` to `status: archived`. Keep `ratified_by`, `ratified_date`, `ratified_where`, `serves:` and `tickets: [OAK-412]` as they are.
- **Mechanism section:** add one sentence citing the ADR: `This decision is recorded in [ADR-NNN](<path>).` Write the path relative to `delivery/archive/`, where the file is about to live.
- **Other relative links:** check the plan's own outbound links for the extra `../` the new folder needs.

**3. Replace the link in the search plan with plain text** (`.agent/plans/strategic/search.plan.md`). The markdown-links validator treats anything under `**/archive/**` as no longer live. So the existing link breaks once the file moves, and a link to the archive path is refused too. The skill's rule is to turn inbound links into plain text before the archiving commit.
- **Before:** `Delivered through [lesson filters](../delivery/lesson-filters.plan.md).`
- **After:** `Delivered through the lesson-filters delivery plan (archived); its filter-vocabulary decision is recorded in [ADR-NNN](<relative path to ADR>).`
- The ADR link is a link to a permanent record, which the validator accepts. It also gives the strategic plan, which the later integrations will serve, a pointer to the rule they must follow.

**4. Correct the live-plan count in the same edit** (`.agent/plans/README.md`):
- **Before:** `There are seven live delivery plans.`
- **After:** `There are six live delivery plans.`
- I recount the files in `.agent/plans/delivery/` (not counting `archive/`) instead of just subtracting one.

**5. Search for any other inbound links.** I search the repo for `lesson-filters.plan.md` and `lesson-filters` to check that the search plan really was the only live file linking to it. Anything else found gets the same plain-text treatment as step 3.

**6. Move the file and commit everything together.**
- Run `git mv .agent/plans/delivery/lesson-filters.plan.md .agent/plans/delivery/archive/lesson-filters.plan.md`.
- Commit the ADR, the plan edits, the search-plan change, the README count and the move as one commit. The pre-commit hooks run the plan estate validator and the markdown-links validator. If either fails, I fix the cause and commit again; I don't skip the hooks.
- After that, I run the consolidation workflow the skill requires on plan completion, so any lessons from the work are captured.

**7. Update Linear ticket OAK-412.**
- Add a comment with the delivery date, the final PR, the new archive path and the ADR.
- Move the ticket to Done.
- This is where the delivery date goes (see below).

## The colleague's three suggestions

| Suggestion | Decision | Why |
|---|---|---|
| `git mv` into the archive folder | **Yes**, as step 6 | The skill requires completed delivery plans to move to `archive/`. But it must come after the ADR and the link change. Moving first would leave the only record of the vocabulary decision in a file no live document links to, and would break the search plan's link. |
| Point the search-plan link at the new path | **No.** Plain text plus a link to the ADR instead | The links validator refuses links into `archive/` because it treats archived files as no longer live, so pre-commit would reject the commit. The skill says to turn such links into plain text, as was done in PR #959 on 2026-09-03. |
| Add `delivered: 2026-12-05` to the frontmatter | **No.** The date goes on OAK-412 | Delivery state belongs in Linear, never in a repo field. Plans are public and record mechanism only; dates belong on the ticket. `status: archived` already shows the plan is finished. The date is also wrong: today is 2026-12-06 and the last PR merged this morning, so the delivery date is 2026-12-06. |

Because the delivery date and PR are on OAK-412, which the plan's `tickets` field points to, anyone who wants to see that it shipped and when can follow the plan's ticket link.
