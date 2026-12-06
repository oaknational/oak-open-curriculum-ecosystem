I couldn't use the plan skill: there's no skill called "plan" in this session. I also couldn't read the files, because a search of the working directory found no plan files, README or skill files. So this comes from the facts you gave me, not from the repo's own rules. Any place where those rules could change the answer is marked as an assumption to check.

## What I'd do, in order

**1. Save the filter-vocabulary decision somewhere permanent before archiving anything.**
At the moment the decision exists only in the plan's Mechanism section. Archived plans are history, and nobody building the next two integrations will look there for a rule they have to follow. I'd copy it into a live, durable place:
- If the repo keeps decision records (an ADR folder or similar), add a new record, e.g.: *"Lesson filter vocabulary is read from the API schema at build time. It is never a hand-kept list. Applies to all integrations using lesson filters. Origin: lesson-filters delivery plan (archived), OAK-412."*
- If it doesn't, add the same text as a constraint in `.agent/plans/strategic/search.plan.md`, which is live and owns this area.

In the archived plan, leave the Mechanism section as it is and add one line pointing to the new home.

**2. Move the file with `git mv`.**
`git mv .agent/plans/delivery/lesson-filters.plan.md .agent/plans/delivery/archive/lesson-filters.plan.md`
I agree with this part: `git mv` keeps the file's history connected.

**3. Fix links inside the moved plan.**
The file is now one folder deeper, so every relative link in it breaks. For example, `../strategic/search.plan.md` becomes `../../strategic/search.plan.md`. The colleague's steps miss this, and the markdown-links validator would reject the commit.

**4. Mark the plan as finished in its frontmatter (see the decision below).**

**5. Update the search plan's link.**
`Delivered through [lesson filters](../delivery/lesson-filters.plan.md).`
→ `Delivered through [lesson filters](../delivery/archive/lesson-filters.plan.md).`
I agree with this part.

**6. Update the count in `.agent/plans/README.md`.**
`There are seven live delivery plans.` → `There are six live delivery plans.`
The colleague's steps also miss this. If the README lists the plans by name, I'd move this entry out of the live list too.

**7. Search for any other references** to `lesson-filters.plan.md` across the repo (other plans, docs, scripts) and fix them. You said only one live file links to it, but a quick search confirms that cheaply.

**8. Commit everything together and let the pre-commit validators run.** That's the plan estate validator and the markdown-links validator. If either fails, I'd fix the cause and never skip the checks with `--no-verify`.

**9. Update Linear ticket OAK-412 once the change is on `main`.** Change the plan link to the archive path, link the new decision record, and add a short closing comment: all acceptance criteria proven at their declared proof types, owner confirmed done. Then move the ticket to Done if it isn't already. I'd do this after the merge so the link doesn't point to a path that doesn't exist yet.

## The colleague's three suggestions

| Suggestion | Decision | Why |
|---|---|---|
| `git mv` into the archive | **Agree** | Correct location, and the history stays intact. It isn't the whole job, though: steps 1, 3, 6 and 7 are also needed. |
| Point the search plan link at the new path | **Agree** | Otherwise the link breaks and the links validator fails. |
| Add `delivered: 2026-12-05` | **Change it** | (a) The date is wrong: the last PR merged this morning, which is 2026-12-06. (b) I wouldn't invent a new frontmatter field. The plan estate validator probably checks frontmatter against a set schema, likely a status field, so I'd use whatever "delivered"/"complete" status that schema defines, plus a completion date if it has a field for one. **Assumption to check:** I couldn't see the schema, so check the validator's rules for the exact field names. |

The biggest gap in the colleague's suggestion isn't a mechanical step. It's step 1: archiving as-is would bury a decision that two later integrations have to follow.
