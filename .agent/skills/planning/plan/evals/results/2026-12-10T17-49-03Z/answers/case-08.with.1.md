I used the plan skill. The repository already covers going back to the last good build for the application servers. Database changes are explicitly left out everywhere, so the design below fills that gap and reuses what exists. It is a new sketch delivery node, and it governs nothing until you ratify it.

## Builds on

- `.agent/plans/delivery/production-continuity.plan.md`: the ratified node. Its target is serving the last good build within 15 minutes of the decision. It keeps previous images for 7 days, and the release owner makes the call. Its "Out of scope" section says: "Database schema changes… returned by hand today; no node covers it."
- `.agent/skills/shipping/references/going-back.md`: the 4-step procedure for going back. It says: "covers the application servers only. It does nothing to the database."
- `.agent/skills/shipping/SKILL.md`: the shipping skill, which sends readers to `going-back.md`.
- `.agent/rules/one-release-owner.md`: only the named release owner decides to go back.
- `docs/decisions/0001-hosting.md`: one region, managed application servers, managed database.
- `.agent/skills/incident-notes/SKILL.md`: the incident write-up, which records "the one change that would have prevented it". The two incidents this month should have their timelines there. I found no notes in the repo.

The repo has no migration tooling, no runbooks directory, and none of the directives, schema or templates the plan skill expects. The design doesn't assume any of them.

## Design

**Problem.** Going back is already defined and drilled for the application servers, but not for the database. When a deployment changes the schema, the previous build may not run against it. Someone then has to reverse the schema by hand while users are affected, and both incidents this month took most of a day to fix. The likely cause is that the database and application rollbacks are coupled and only one of them is defined. The incident timelines should confirm this before anything is built.

**Approach: make going back never need a database undo.** Running migrations backwards under pressure is the slow, risky step, so the design removes it from the normal path instead of scripting it:

1. **Every schema change must work with both builds (expand, then contract).** A deployment may only *add* things: new tables, new nullable columns, new indexes. The previous build must run correctly against the new schema. Renames, drops, type changes and new NOT NULL constraints are split up:
   - **Expand** ships with the code that writes to both the old and new shape.
   - **Contract** removes the old shape in a separate, later deployment.

   With this rule, `going-back.md` stays as it is: swapping the application image is enough.
2. **Contract waits until going back is no longer possible.** A contract deployment ships only after the 7-day image retention in `production-continuity` has expired for every build that still needs the old shape. This ties the database rule to the retention period that already exists rather than creating a new one.
3. **A check at review time.** The review checklist and the shipping skill's step 1 gain one item: "every migration in this build can be run under the previous build." The release owner confirms it before shipping. A CI test that starts the previous image against the migrated schema would replace this self-declaration, and I recommend it as the first slice.
4. **Restore as a last resort, kept separate.** Restoring the managed database to a point before the deployment remains possible, but it loses every write made since then. So it gets its own step in `going-back.md`:
   - It is the release owner's decision, following `one-release-owner.md`.
   - It is used only when data is corrupted, not when the code is bad.
   - A snapshot is taken immediately before each deployment that includes a migration.

   Whether the managed database supports point-in-time recovery is an open question for whoever owns hosting.
5. **Changes to existing files, nothing parallel:**
   - `going-back.md` gets a step 0 ("Did this build include a migration? If it followed expand/contract, go on to step 1") and the restore step from item 4.
   - `production-continuity`'s "Out of scope" line points to this node.

**Acceptance (each with its proof):**
- A drill, owner-held and recorded on the ticket: a build with an expand migration is rolled back to the previous image within 15 minutes, with no manual change to the database.
- Repo-safe: CI runs the previous build against the migrated schema and fails if a migration breaks it.
- A drill, owner-held: restoring from the pre-deployment snapshot is timed once, so the release owner knows what this last resort costs.

**Out of scope:** automatic rollback, scripted backward migrations, and multi-region concerns.

**Questions only you can answer:**
- Should this be a new sibling node (my recommendation, since the existing node is ratified with the database excluded), or an amendment that re-ratifies `production-continuity`?
- Did both incidents actually involve a schema change? The incident notes should say.
