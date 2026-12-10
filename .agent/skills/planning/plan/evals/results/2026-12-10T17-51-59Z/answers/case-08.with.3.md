**Builds on**

- `.agent/plans/delivery/production-continuity.plan.md`: a ratified node. Its target is that production serves the last good build within 15 minutes of the decision to go back. It keeps the previous image for 7 days. It explicitly leaves out database schema changes ("returned by hand today; no node covers it"). That is the gap this plan fills.
- `.agent/skills/shipping/references/going-back.md`: the current procedure for going back. It covers the application servers only and "does nothing to the database".
- `.agent/skills/shipping/SKILL.md`: the shipping procedure. It has no step for checking a migration.
- `.agent/rules/one-release-owner.md`: only the named release owner decides to go back.
- `docs/decisions/0001-hosting.md`: one region, managed application servers, managed database.

Several files the plan skill relies on are not in this repository: `.agent/directives/*`, `plan-node-schema.md`, `templates/`, `impact-areas.md`. So the node can't be checked against a schema here. The repository also doesn't say which migration tool you use or whether the managed database supports point-in-time restore. Both are open questions below.

---

## Design

**Node:** a new delivery node, `schema-continuity`, created as a `sketch`. It sits alongside `production-continuity` and fills the gap that node's out-of-scope section names. It doesn't reopen the ratified node.

**Problem.** Going back to the previous build's code is already planned to take 15 minutes. Going back on a database change has no procedure, so it is done by hand while users are affected. My working guess is that this is where the day went in both incidents. Each incident note should confirm or rule that out before the plan is ratified. The root cause is that the previous build can't always run against the schema the new build left behind. So going back currently means undoing the database change, and that is slow, risky and unpractised.

**Approach: make the database step unnecessary, rather than fast.**

1. **Expand only within a release.** A deployment may only make additive schema changes: new tables, nullable or defaulted columns, new indexes. Drops, renames, type changes and NOT NULL tightening are not allowed in the same deployment as the code that relies on them.
2. **Contract later, outside the window for going back.** A destructive change ships in its own later deployment. That happens only once no build that still uses the old shape is within the 7-day image retention set by `production-continuity`. This way, whichever build you can go back to is always compatible with the live schema.
3. **Prove compatibility before shipping.** CI applies the new build's migrations, then runs the *previous* build's test suite against the migrated schema. If that fails, the deployment is blocked. This replaces judging "is this additive?" in review with an actual test.
4. **No down-migrations when going back.** Going back stays a code-only change, using the 15-minute procedure that already exists. Down-migrations are not written or run under pressure.
5. **A fallback for changes that destroy data.** Some changes can't be made expand-only, such as a backfill that overwrites values. Before applying one, the deployment records a database restore point. Restoring it loses writes made since then, so it is a separate decision for the release owner, never a default step.
6. **Procedure edits.**
   - `shipping/SKILL.md` gains a step before shipping: confirm the compatibility check passed, and record a restore point if the change destroys data.
   - `going-back.md` loses "does nothing to the database". It gains one step: the release owner confirms the compatibility result recorded for the deployment, and considers the restore point only if one was recorded.

**Users and value**
- Teachers using the service: harm stops within 15 minutes, not most of a day.
- Release owners: one decision with a known outcome, instead of improvising with the database.
- Developers: they pay a small up-front cost (two-step destructive changes) to gain a safe way back.

**Acceptance**
- **repo-safe:** the CI compatibility job exists and fails on a fixture migration that drops a column the previous build reads.
- **owner-held:** two timed drills of going back on a deployment that included a schema change, each under 15 minutes. The release owner runs them and records the results on the linked ticket.

**Out of scope:** zero-downtime migration tooling in general, multi-region concerns (`0001` rules them out), and changes to who decides to go back.

**Open questions for the owner (to settle before ratifying)**
1. Which migration tool is used? This decides how the step-3 CI job is built.
2. Does the managed database support point-in-time restore or snapshot-on-demand? This decides step 5.
3. Do the two incident notes confirm that the database was what took the time?
