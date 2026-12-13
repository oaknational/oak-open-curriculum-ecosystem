I couldn't follow a plan skill. None is installed in this session, and the repo doesn't define one either: I searched for a plan `SKILL.md` and for anything under `.agent/`, and found nothing. So the steps below are my own judgement, based on what you've told me, not on any file I read. Check the frontmatter schema and the plan's internal links against the real files before applying it.

## On the colleague's suggestion

- **`git mv` into the archive: agreed.** Archived delivery plans belong in `delivery/archive/`, and `git mv` keeps the file's history.
- **Repoint the link in the search plan: agreed, but that's not all the move breaks.**
  - The new link is `../delivery/archive/lesson-filters.plan.md`.
  - Any relative links *inside* the moved plan now resolve from one folder deeper, so each needs another `../`. The markdown-links validator would reject the commit otherwise.
  - `README.md` would still say "seven live delivery plans" after the move, so it has to change too.
- **`delivered: 2026-12-05`: declined, for two reasons.**
  1. **The date is wrong.** The last PR merged this morning, 2026-12-13, so 12-05 is not when it shipped.
  2. **The field may not exist.** Adding a frontmatter key the schema doesn't define risks failing the plan estate validator, and invents a second way to say "done". The folder already shows the plan shipped. I'd use the schema's own lifecycle field instead (e.g. `status:`). If the schema does have a completion-date field, I'd fill it with 2026-12-13.
- **Missing step: save the decision before archiving.** The plan's Mechanism section is the only record that the filter vocabulary comes from the API schema at build time and is never a hand-kept list. Two later integrations have to follow that rule, and an archived plan is a historical record, not somewhere people look for current rules. So it gets its own permanent record first.

## What I'd do, in order

1. **Check the inputs.**
   - Read `lesson-filters.plan.md` to get the exact Mechanism text, its frontmatter and its relative links.
   - Read the plan estate validator's schema to find the field for a finished or archived plan.
   - Search the repo for `lesson-filters.plan.md` in case anything links to it besides the search plan.
2. **Record the decision somewhere permanent.**
   - Where the repo keeps decision records (ADRs or similar), add one. Context: lesson filters, OAK-412. Decision: the filter vocabulary is read from the API schema at build time and is never a hand-kept list. Consequence: later integrations must do the same.
   - If there's no such folder, add a short "Decisions" entry to `strategic/search.plan.md`.
   - In the plan's Mechanism section, leave the text and add: `Recorded as a lasting decision in [<record>](<path>).`
3. **Move the file:** `git mv .agent/plans/delivery/lesson-filters.plan.md .agent/plans/delivery/archive/lesson-filters.plan.md`
4. **Fix the links inside the moved plan.** Add one `../` to each relative link (e.g. `../strategic/search.plan.md` becomes `../../strategic/search.plan.md`), plus the link added in step 2.
5. **Update the moved plan's frontmatter.** Set the schema's lifecycle field to its finished/archived value, and a completion date (2026-12-13) only if the schema has that field. No `delivered:` key.
6. **Edit `strategic/search.plan.md`:**
   `Delivered through [lesson filters](../delivery/lesson-filters.plan.md).`
   becomes
   `Delivered through [lesson filters](../delivery/archive/lesson-filters.plan.md).`
7. **Edit `README.md`:** `There are seven live delivery plans.` becomes `There are six live delivery plans.` (if the README lists the plans, remove this one from the list too).
8. **Commit the move and all edits together** so the pre-commit validators see the whole change. If a validator fails, fix the cause; don't use `--no-verify`. Example message: "Archive lesson-filters delivery plan; record build-time filter-vocabulary decision".
9. **Update Linear OAK-412.**
   - Change the plan link to the archive path.
   - Add a link to the decision record.
   - Note that every acceptance criterion was proven and the owner confirmed completion on 2026-12-13.
   - Move it to Done if it isn't already.

I've run nothing and edited no files or tickets.
