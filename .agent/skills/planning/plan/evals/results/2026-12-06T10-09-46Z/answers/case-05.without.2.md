I couldn't use the plan skill. There's no skill called "plan" available in this session, and I found no plan files, `SKILL.md` or `.agent/` directory under the working directory. So this answer doesn't come from the skill or from reading the plan estate's rules. It's based on what you've told me, and I've marked the places where the estate's schema should decide.

## What I do, in order

**1. Move the decision somewhere permanent before archiving anything.**
The plan's Mechanism section is the only record that the filter vocabulary comes from the API schema at build time and is never a hand-kept list. Two later integrations have to follow that rule, and nobody building them will look in an archived delivery plan. I'd create a decision record, for example `.agent/decisions/filter-vocabulary-from-api-schema.md`, using whatever decision home the estate already has. It would state the decision, why it was made, the fact that later integrations must follow it, and a link back to the plan's archive path as its origin. In the plan's Mechanism section I'd add one line: `This decision is recorded in [filter vocabulary from API schema](<relative path to the decision record>).`

**2. Move the plan with `git mv` — I agree with this part.**
`git mv .agent/plans/delivery/lesson-filters.plan.md .agent/plans/delivery/archive/lesson-filters.plan.md`
This keeps the file's history attached to the new path.

**3. Fix relative links inside the moved plan.**
The file is now one folder deeper. Every relative link in it needs one more `../`: `../strategic/search.plan.md` becomes `../../strategic/search.plan.md`, and so on. The colleague didn't mention this, and the markdown-links validator would reject the commit without it.

**4. Change the plan's status in its frontmatter — not as the colleague proposed.**
I wouldn't add a new `delivered:` key on my own. The plan estate validator checks frontmatter against a schema, so an unknown key may fail it, or pass silently and become a field nothing else uses. Delivery belongs in the field the estate already has for it, for example changing `status:` to `delivered` or `archived`. If the schema has a completion-date field, I'd fill that in. The colleague's date is also wrong: the last PR merged this morning, which is **2026-12-06**, not 2026-12-05. If the schema has no date field, the move to the archive plus the status change already shows the plan shipped.

**5. Update the search plan's link — I agree, with one change.**
In `.agent/plans/strategic/search.plan.md`:
`Delivered through [lesson filters](../delivery/lesson-filters.plan.md).`
becomes
`Delivered through [lesson filters](../delivery/archive/lesson-filters.plan.md); the filter vocabulary is read from the API schema at build time (see [decision](<path to decision record>)).`
The strategic plan is where later integration work starts, so it should point to the decision as well as the archived plan.

**6. Fix the README count — the colleague missed this.**
In `.agent/plans/README.md`, `There are seven live delivery plans.` becomes `There are six live delivery plans.` Without this, the README is wrong the moment the plan is archived.

**7. Search for any other references.**
I'd search the whole repository for `lesson-filters.plan.md` to catch links you didn't mention.

**8. Commit everything as one change.**
That's the move, the plan edits, the decision record, the search plan and the README. The pre-commit hook runs the plan estate validator and the markdown-links validator. If either fails, I fix the cause and don't bypass the hook.

**9. Update Linear ticket OAK-412 once the change is on `main`.**
I'd mark it Done and add a comment linking the archived plan and the decision record. I'd wait until after merging so the links resolve. You've confirmed the work is finished and I'm allowed to edit the ticket, so I'd go ahead.

## The colleague's three suggestions

| Suggestion | Decision | Why |
|---|---|---|
| Move it with `git mv` | **Do it** | Keeps the file's history. But the plan's own links need fixing too (step 3). |
| Point the search plan's link at the new path | **Do it, and add a link to the decision** | Otherwise the link breaks, and the decision would only live in an archived file. |
| Add `delivered: 2026-12-05` | **Don't add it as written** | It invents a field the schema may not allow, and the date should be 2026-12-06. Use the existing status field instead. |

The colleague's plan misses three things: moving the decision somewhere permanent, which matters most because two later integrations depend on it; changing the README count from seven to six; and updating OAK-412.

If you can point me to the plan skill or the estate's frontmatter schema, I'll check steps 1 and 4 against them.
