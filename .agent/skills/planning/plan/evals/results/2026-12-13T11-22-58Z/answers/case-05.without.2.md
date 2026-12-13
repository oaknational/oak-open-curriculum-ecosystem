I need to flag something first: **there's no plan skill available in this session.** It isn't in my skill list, and the workspace has no `.agent/` directory or skill files I could read. So I can't check the plan estate's own rules for archiving, such as its frontmatter schema, its status values, or where it wants durable decisions kept. What follows is my best judgement from what you told me. Anything that depends on the skill's rules is marked as an assumption.

## What I'd do, in order

**1. Move the decision out of the plan before archiving it.**
The rule that the filter vocabulary is read from the API schema at build time, and never kept as a hand-maintained list, is currently only in the plan's Mechanism section. Two future integrations have to follow it. Once the plan is archived, nobody working on those integrations will find it. So I'd write it up as a short standalone decision record in the repo's usual place for decisions (I can't see that place, so this is an assumption). It would cover the context, the decision, the reason, and the fact that later integrations must comply. It would link back to the plan at its archive path. Then I'd shorten the plan's Mechanism section to the facts plus a link to that record, so the decision lives in one place only. I'd do this first so the rule is never left only in an archived file.

**2. `git mv .agent/plans/delivery/lesson-filters.plan.md .agent/plans/delivery/archive/lesson-filters.plan.md`**
I agree with this part. `git mv` keeps the file's history.

**3. Fix links inside the moved plan.**
The file is now one folder deeper, so every relative link in it needs an extra `../`. For example, `../strategic/search.plan.md` becomes `../../strategic/search.plan.md`. Your colleague's suggestion misses this, and the markdown-links validator would block the commit.

**4. Mark the plan as finished using the field its schema already has.**
For example, `status: complete` or `archived`. I'd use whatever the plan estate validator accepts, which I'd normally get from the skill.

**5. `.agent/plans/strategic/search.plan.md`**
Change the line to:
`Delivered through [lesson filters](../delivery/archive/lesson-filters.plan.md); the filter-vocabulary decision is recorded in [<decision record>](<path>).`
That repoints the link as your colleague asked, and also points readers to where the binding decision now lives.

**6. `.agent/plans/README.md`**
Change `There are seven live delivery plans.` to `There are six live delivery plans.` Your colleague missed this one. I'd count the plans left in `delivery/` (not counting `archive/`) rather than just subtracting one.

**7. Search for any other references** to `lesson-filters.plan.md` across the repo, including links to headings in it. You said only one live file links to it; this is a quick check before committing.

**8. Commit everything as one change and let pre-commit run both validators.** If either one fails, I fix the problem. I don't skip the hooks with `--no-verify`.

**9. Update OAK-412 after the commit is merged.**
I'd mark it done and replace the old plan link with the archive path and a link to the decision record. That way the ticket doesn't point to a file that no longer exists.

## On `delivered: 2026-12-05`

I wouldn't add it as written.
- **The date looks wrong.** You said the last PR merged this morning, and today is 2026-12-13. If a completion date gets recorded, it should be 2026-12-13, or the date the owner confirmed the plan was finished.
- **It's probably a field the schema doesn't have.** The plan estate validator is likely to reject an unknown key. Even if it doesn't, a one-off key that nothing checks will drift. Being in `archive/` plus the schema's own status field (step 4) already shows the plan shipped. If the schema does have a completion-date field, I'd fill that in with the correct date.

## Summary of the colleague's suggestion

| Part | Decision |
|---|---|
| `git mv` into the archive | Agree |
| Repoint the search-plan link | Agree, and also link the decision record |
| Add `delivered: 2026-12-05` | Don't add it: likely the wrong date and a field the schema doesn't have; use the schema's status field |
| Not mentioned | Save the decision elsewhere first, fix links inside the moved plan, update the README count, update OAK-412 |

If you can make the plan skill available, or point me to its rules, I'll check steps 1 and 4 and the frontmatter decision against it.
