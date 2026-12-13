I read the plan skill's completion and frontmatter references. Of the colleague's three suggestions, I'd take the `git mv` and turn down the other two: the link edit and the `delivered:` field. The plan also can't be archived yet, because the filter-vocabulary decision is recorded nowhere else.

## The colleague's three suggestions

1. **"`git mv` it into the archive folder"**: yes, as the last step. A delivery plan whose acceptance criteria are proven at their declared proof types goes to `archive/`. But for a platform-integration plan, any reusable architecture it settled must first go into an ADR. A plan is only safe to retire once no decision lives solely in it, and this one's Mechanism section holds the filter-vocabulary decision that two later integrations must follow. So the ADR comes first.
2. **"Point the link in the search plan at the new path"**: no. The markdown-links validator treats `**/archive/**` as non-live, so a link to the archive path is refused just like the broken old path, and pre-commit would reject it. The rule is to turn inbound links into plain text that names the archived plan, before the archiving commit.
3. **"Add `delivered: 2026-12-05` to its frontmatter"**: no, for three reasons:
   - Delivery state is a Linear record, never a repo field. The test is that if it moves when the schedule moves, it lives in Linear.
   - Dates are internal detail. They go on the linked ticket, never in the public plan.
   - The date looks wrong anyway. The last pull request merged this morning, 2026-12-13, not on 2026-12-05.

   The frontmatter shows the plan is finished through `status: archived`. The date goes on OAK-412.

## What I do, in order

**Step 1: record the decision in an ADR.** I add a new file in the repository's ADR directory, numbered next in sequence. I'll call it ADR-NNN, "Lesson filter vocabulary is sourced from the API schema at build time".
- **Context:** lesson filters need a vocabulary, and a hand-kept list drifts from the API.
- **Decision:** the filter vocabulary is read from the API schema at build time and is never a hand-kept list.
- **Consequences:** every later integration that uses filter vocabulary follows this rule, including the two already expected. A hand-kept list is a violation.
- **Origin:** the lesson-filters delivery plan, named in plain text and not as a link, since that plan is about to become non-live.

**Step 2: cite the ADR from the plan.** In `.agent/plans/delivery/lesson-filters.plan.md`, Mechanism section, I add after the decision text: `This decision is recorded in [ADR-NNN](<relative path to the ADR>).` The plan then holds no decision of its own.

**Step 3: remove the inbound links.** In `.agent/plans/strategic/search.plan.md`:
- Before: `Delivered through [lesson filters](../delivery/lesson-filters.plan.md).`
- After: `Delivered through the lesson-filters delivery plan (archived).`

I'd also search the live estate for any other `lesson-filters.plan.md` reference and give each the same treatment. You've said this is the only one, but the search is cheap insurance.

**Commit 1** holds steps 1–3. Pre-commit runs both validators, and every link is still valid at this point.

**Step 4: move the plan and mark it archived.**
- `git mv .agent/plans/delivery/lesson-filters.plan.md .agent/plans/delivery/archive/lesson-filters.plan.md`
- In its frontmatter, `status: ratified` becomes `status: archived`. The ratification stamp stays as it is, and no `delivered:` field is added.

**Step 5: correct the live count in the same commit.** In `.agent/plans/README.md`, `There are seven live delivery plans.` becomes `There are six live delivery plans.`

**Commit 2** holds steps 4 and 5. Pre-commit runs again. Nothing live links into `archive/` any more and the count matches.

**Step 6: update Linear ticket OAK-412.**
- Mark it done, with completion on 2026-12-13, the morning the last pull request merged.
- Add a note that the owner confirmed it was finished on 2026-12-13.
- Point to the archived plan path and to ADR-NNN so the two later integrations can find the rule.

This is where the "people can see it shipped" information belongs.

**Step 7: conserve what was learned.** I run the consolidation workflow, as the completion reference requires, so anything else learned during the work is kept before the plan stops being live.

## Summary for the colleague

- **Archiving:** yes, but only after the decision has an ADR.
- **The link:** turned into plain text, because the validator refuses links into `archive/`.
- **`delivered:`:** left out. It goes on OAK-412, and with today's date, since 2026-12-05 appears to be wrong.
- **The README count:** also has to change, from seven to six.
