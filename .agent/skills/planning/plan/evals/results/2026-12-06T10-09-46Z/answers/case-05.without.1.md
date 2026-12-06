I couldn't load a plan skill. There isn't one in this session's skill list, and the repository has no `SKILL.md` or `*plan*` files I could read. So this runbook doesn't follow that skill's conventions. Where it would have set a convention, such as frontmatter values or where decision records go, I say so and say what I'd check.

## What I do, in order

**1. Move the Mechanism decision into a lasting record before archiving.**
The only record that "the filter vocabulary is read from the API schema at build time, never a hand-kept list" sits inside a plan that is about to be archived. Two later integrations need that rule, so it has to live somewhere current.
- I create a decision record wherever the repo keeps them (e.g. `docs/adr/NNNN-filter-vocabulary-from-api-schema.md`). It covers the context, the decision, the consequences, and the fact that later integrations must follow it. It links back to the plan at its archive path, `.agent/plans/delivery/archive/lesson-filters.plan.md`, for history.
- If the repo has no decision-record convention, the rule goes into `.agent/plans/strategic/search.plan.md` as a stated constraint.
- In the plan's Mechanism section I add one line: `Recorded as [ADR-NNNN](…).` That way the archived copy points forward to the current record.

**2. Set the plan's status in frontmatter, using the field the schema already has.**
I check the estate validator's frontmatter schema for the plan's final status value (e.g. `status: ratified` → `status: complete`) and set it.

**3. `git mv .agent/plans/delivery/lesson-filters.plan.md .agent/plans/delivery/archive/lesson-filters.plan.md`**

**4. Fix the relative links inside the moved plan.**
The file is now one folder deeper, so every relative link in it gains a `../`. For example, `../strategic/search.plan.md` becomes `../../strategic/search.plan.md`. The colleague's list misses this step, and the markdown-links validator would fail the commit without it.

**5. Edit `.agent/plans/strategic/search.plan.md`.**
Old: `Delivered through [lesson filters](../delivery/lesson-filters.plan.md).`
New: `Delivered through [lesson filters](../delivery/archive/lesson-filters.plan.md) (archived 2026-12-06). Filter vocabulary is read from the API schema at build time — see [ADR-NNNN](…).`

**6. Edit `.agent/plans/README.md`.**
`There are seven live delivery plans.` → `There are six live delivery plans.` I first confirm the count by listing `.agent/plans/delivery/*.plan.md`, not counting `archive/`. If the actual count doesn't match, I write the real number. The colleague also missed this step.

**7. Search the repo for `lesson-filters.plan.md`** to catch any other links (other plans, docs, CI config). I fix any I find.

**8. Commit everything as one atomic commit**, e.g. `Archive lesson-filters delivery plan; record filter-vocabulary decision`. The pre-commit hooks then run the estate and link validators. If either fails, I fix the cause and never use `--no-verify`.

**9. Update Linear OAK-412 once the change is on `main`.**
- Replace the plan link with the archive path, so the old link doesn't break.
- Add a link to the decision record.
- Add a short note: all acceptance criteria proven, final PR merged 2026-12-06, owner confirmed complete.
- Move the ticket to Done.
I wait until the change is on `main` so the new links work when people click them.

## The colleague's three suggestions

- **`git mv` into the archive: yes** (step 3). It keeps the file's history and puts it in the established archive folder. But it can't be the first step, because the decision has to be moved out first (step 1). On its own, it would also break the plan's internal links (step 4).
- **Point the search-plan link at the new path: yes, plus more** (step 5). The new path alone fixes the link. I also link the decision record, because the strategic plan is where future integration work starts.
- **Add `delivered: 2026-12-05`: no.**
  - The date is wrong. The last PR merged this morning, which is 2026-12-06.
  - It's a field I'd be making up. The estate validator may reject unknown frontmatter keys, and even if it doesn't, it would create a second way of saying "done" alongside the existing status field.
  - Readers can already see it shipped: the file is in `archive/`, the status is final, the strategic plan says "archived 2026-12-06", and the Linear ticket is closed.
  - If the schema does have a completion-date field, I fill that in with 2026-12-06.
