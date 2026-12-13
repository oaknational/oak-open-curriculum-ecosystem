There's no skill called "plan" in this session (the available ones are dataviz, update-config, code-review, simplify and similar), and `.agent/` isn't in my working directory, so I couldn't load the skill or read the plan files. The sequence below is based on what you've told me. Anything that depends on how your estate is set up is marked.

## What I do, in order

**1. Check the plan is ready to archive.** It's ratified, every acceptance criterion is proven at its declared proof type, and the owner has confirmed it's finished. All three conditions hold, so I go ahead.

**2. Save the Mechanism decision somewhere permanent before moving anything.** This is the step the colleague's suggestion skips. Plans document work, so an archived plan is somewhere nobody looks for current rules. Two future integrations must follow this decision, so it can't live only in an archived file. I write a decision record in the estate's usual place for decisions (an ADR, if that's your convention):

> **Decision: Lesson filter vocabulary is derived from the API schema at build time.** The filter vocabulary is read from the API schema during the build and is never maintained as a hand-kept list. Applies to all future integrations that expose lesson filters (two are already known). Origin: lesson-filters delivery plan (archived), OAK-412.

If the estate has no decision-record convention, I put it in a "Decisions" section of `strategic/search.plan.md`, since that plan outlives this one. I also add a line to the plan's Mechanism section pointing to the new record, so the archived copy shows where the rule now lives.

**3. Move the plan:** `git mv .agent/plans/delivery/lesson-filters.plan.md .agent/plans/delivery/archive/lesson-filters.plan.md`

**4. Edit the moved plan:**
- **Frontmatter:** I set the existing lifecycle field to its completed or archived value, whatever the estate validator's schema allows. I don't add a new key.
- **Body:** I add a short completion note: "Completed 2026-12-13; all acceptance criteria proven; final PR <link>; owner confirmed. Durable decision recorded in <decision record>."
- **Its own relative links:** the file is now one folder deeper, so every relative link inside it breaks. For example, `../strategic/search.plan.md` becomes `../../strategic/search.plan.md`.

**5. Edit `strategic/search.plan.md`:**
`Delivered through [lesson filters](../delivery/lesson-filters.plan.md).` →
`Delivered through [lesson filters](../delivery/archive/lesson-filters.plan.md); filter vocabulary follows [<decision record>](<path>).`

**6. Edit `plans/README.md`:** `There are seven live delivery plans.` → `There are six live delivery plans.` The colleague's suggestion misses this. If the README also lists the plans by name, I remove this one from the list.

**7. Look for other references:** I grep for `lesson-filters.plan.md` across the repo, including other archived plans, in case there are links beyond the one you mentioned.

**8. Commit everything in one commit** so there's never a commit with broken links. The pre-commit hook runs the plan estate and markdown-links validators. If either fails, I fix the cause and never use `--no-verify`.

**9. Update OAK-412 after the commit lands:** I replace the plan link with the archive path, add the decision record link and the completion date, and close the ticket if it's still open. I do this last so the new link resolves when it's posted.

## The colleague's three suggestions

- **`git mv` into the archive: yes,** but only after step 2. Moving it first would bury the one place the vocabulary decision is written down.
- **Repoint the search plan link: yes,** and that's not enough by itself. The moved plan's own relative links and the README count also need fixing, otherwise the validators fail or the README becomes wrong.
- **Add `delivered: 2026-12-05`: no,** for two reasons:
  1. **The date is wrong.** The last PR merged this morning, so the plan finished on 2026-12-13, not 2026-12-05.
  2. **The key may not be allowed.** Unless the validator's schema defines a `delivered` key, inventing one either fails validation or starts a field no other plan has. The archive location, the status field, the completion note and the merge commit already show that it shipped.

  If the schema does define a completion-date field, I use that field with 2026-12-13.
