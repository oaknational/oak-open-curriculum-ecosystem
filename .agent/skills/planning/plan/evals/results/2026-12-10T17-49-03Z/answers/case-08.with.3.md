## Builds on

- `.agent/plans/delivery/production-continuity.plan.md`: the ratified node this one extends. Its goal is that production runs the last good build within fifteen minutes. It keeps the previous image for seven days and lets only the release owner decide to go back. Its out-of-scope section names the gap this plan fills: "A deployment that changed the schema is returned by hand today; no node covers it."
- `.agent/skills/shipping/references/going-back.md`: the current procedure for going back. It covers the application servers only and "does nothing to the database".
- `.agent/skills/shipping/SKILL.md`: the shipping steps (ship to one server, then all, then watch for thirty minutes), which link to the going-back procedure.
- `.agent/rules/one-release-owner.md`: only the named release owner decides to go back.
- `docs/decisions/0001-hosting.md`: the service runs in one region on managed application servers with a managed database.
- `.agent/skills/review/references/checklist.md`: has nothing on schema changes yet. This plan adds to it.
- `.agent/skills/incident-notes/SKILL.md`: the write-up after an incident. Its "one change that would have prevented it" line is where the two incidents this month should feed in.

The plan skill expects a schema, templates and directives under `.agent/` (`plan-node-schema.md`, `templates/`, `directives/*.md`, `impact-areas.md`). None of these are in the repository, so the node's shape follows `production-continuity.plan.md`.

## Design

**Node:** a new `delivery` node, `.agent/plans/delivery/schema-reversal.plan.md`, born `status: sketch`. It depends on `production-continuity` (blocking) and covers only what that node leaves out. It does not change the ratified node.

**Problem.** Going back to the previous build takes minutes. The database doesn't go back with it. When a deployment has changed the schema, the old build may not run against the new schema, so someone has to reverse the schema by hand while production is down or broken. That is most of a lost day. Users feel it, and so does the release owner, who has nothing written to follow. Constraints: one region with a managed database, the rule that only the release owner decides, and seven days of image retention.

**Approach: make going back never need a database undo, and keep a rehearsed reversal for the exception.** Reversing the schema in a hurry carries the most risk. Restoring a snapshot also throws away every user write made since the deployment. So the plan avoids needing either:

1. **Every schema change ships as additive only (the "expand" step).** A deployment may add tables, nullable columns and indexes. It may not drop, rename or narrow anything, or change a column's type. If the schema only grew, the previous build still runs against it, so going back is just `going-back.md` as it stands today, in under fifteen minutes.
2. **Destructive changes ship separately and later (the "contract" step).** Dropping or renaming happens in its own deployment, with no application code in it. It ships only after the seven-day image retention has expired for every build that needed the old shape. That way no build we could go back to depends on something the contract step removed. This ties the database rule to the retention window `production-continuity` already set.
3. **Every migration comes with a written reverse migration, tested in CI.** CI applies the migration, reverses it, and applies it again on a copy of the schema. The reverse script is for the rare change that can't be made additive. It is never the first thing anyone reaches for.
4. **A snapshot before every migration, used only as a last resort.** The managed database takes a point-in-time snapshot immediately before each migration runs. Restoring it loses writes, so the procedure treats it as the release owner's explicit last choice, never a default step.
5. **One procedure, one decider.** `going-back.md` gains a database decision step after step 2:
   - schema change was additive: do nothing to the database;
   - schema change was not additive: run its tested reverse migration;
   - the reverse migration fails: the release owner chooses whether to restore the snapshot, accepting the lost writes.

   The release owner makes each of these calls, as `one-release-owner.md` already requires.
6. **Enforced where changes enter.** `review/references/checklist.md` gains two checks: "migration is additive, or is a contract step shipped alone after retention" and "reverse migration present and CI-tested". `shipping/SKILL.md` gains "confirm the pre-migration snapshot exists" before shipping to the first server.

**Why this works:** most of the lost day came from the old build and the new schema not fitting together. Steps 1 and 2 remove that mismatch for almost every deployment. Steps 3 to 5 turn the rest from improvisation into a rehearsed procedure.

**Acceptance (outcome, with proof):**
- Two timed drills on a copy of production. One goes back over an additive migration, the other over a non-additive one using its reverse script. Each must finish in under fifteen minutes. This is owner-held: the release owner verifies it and the result is recorded on the ticket.
- A CI job fails any migration without a reverse script or a passing apply, reverse, apply cycle. This is repo-safe, and the instrument is the CI job itself.

**Out of scope:** recovering writes lost to a snapshot restore, multi-region setups, and changing who decides to go back.

**Owner decisions needed before ratification:**
- Is a forced wait of at least seven days before destructive schema changes acceptable?
- Is losing writes on a snapshot restore acceptable as a last resort, or does that case need its own node?
