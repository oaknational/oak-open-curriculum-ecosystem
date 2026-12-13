The colleague's suggestion gets one part kept and two parts changed. The `git mv` is right. Re-pointing the link would be refused by the validator. The `delivered:` field belongs on the Linear ticket, not in the plan. There is also something they left out that has to come first: getting the filter-vocabulary decision out of the plan before it's archived.

## What I do, in order

**1. Record the vocabulary decision in an ADR (new file, in the repo's ADR folder, using its numbering and template).**
- Context: the lesson-filters integration needed a filter vocabulary.
- Decision: the filter vocabulary is read from the API schema at build time and is never a hand-kept list.
- Consequences: later integrations that expose filters must take their vocabulary the same way. Two are already known.

Why: this is a platform-integration plan. The skill says reusable architecture it settled, such as a source-of-truth choice, must be moved into an ADR before the plan closes. A plan is only safe to archive when no decision lives solely in it. Right now the Mechanism section is the only record of a rule two future integrations have to follow, and archived plans aren't treated as live.

**2. Edit `lesson-filters.plan.md`, Mechanism section.** I keep the text and add one sentence: `This choice is recorded in [ADR-NNN: Filter vocabulary is read from the API schema](<relative path to the ADR>).` I also run the consolidation step the skill names for plan completion, so any other lessons from the work are kept somewhere live.

**3. Edit `.agent/plans/strategic/search.plan.md`.** I change
`Delivered through [lesson filters](../delivery/lesson-filters.plan.md).`
to
`Delivered through the lesson filters delivery plan (archived); its filter-vocabulary decision is recorded in [ADR-NNN](<relative path to the ADR>).`
I don't point the link at the archive path. The markdown-links validator treats `**/archive/**` as non-live, so it refuses a link to the archive path just as it refuses one to the old path. The rule is to turn the link into plain text naming the plan before the archiving commit. Pointing at the ADR keeps a working link to the part that still matters.

Before committing, I search the whole repo for `lesson-filters.plan` to confirm this really is the only inbound link. Any others get the same treatment.

**4. Commit 1:** the ADR, the Mechanism citation and the link change. The pre-commit validators run here. If they fail, I fix the cause and don't bypass the hook.

**5. Archive the plan in one commit (commit 2):**
- `git mv .agent/plans/delivery/lesson-filters.plan.md .agent/plans/delivery/archive/lesson-filters.plan.md`
- In the plan's frontmatter, change `status: ratified` to `status: archived`. I leave the ratification fields, `serves`, `impact_areas` and `tickets: OAK-412` as they are.
- The file is now one folder deeper, so I check its own relative links (for example `../strategic/search.plan.md` becomes `../../strategic/search.plan.md`).
- In `.agent/plans/README.md`, change `There are seven live delivery plans.` to `There are six live delivery plans.` The skill says to update the live count in the same edit as the move, so the count is never wrong between commits.

**6. Update Linear ticket OAK-412.** I set it to Done, record when it shipped, link the merged pull request(s), and add pointers to the archived plan path and the new ADR.

## The colleague's three suggestions

- **`git mv` into the archive folder: kept**, as step 5. The plan meets the completion rule: every acceptance criterion is proven at its declared proof type and the owner has confirmed. But it comes after the ADR step, not first.
- **Point the search-plan link at the new path: changed.** The links validator would refuse it. The link becomes plain text naming the archived plan, plus a link to the ADR.
- **Add `delivered: 2026-12-05` to the frontmatter: declined.**
  - Delivery state is tracked in Linear, never in the repo. If a fact changes when the schedule changes, it belongs in Linear.
  - Plans are public and record mechanism only; dates go on the ticket.
  - In the repo, "this shipped" is already shown by `status: archived`.
  - The date also looks wrong. You said the last pull request merged this morning, and today is 2026-12-13, not 2026-12-05. On the ticket I'll use the actual merge date from the pull request, not the colleague's date.
