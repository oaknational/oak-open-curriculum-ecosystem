The repository already covers going back for the application servers, but nothing covers the database. The plan below fills that gap rather than starting over.

## Builds on

- `.agent/plans/delivery/production-continuity.plan.md` is a ratified node. Its target is serving the last good build within 15 minutes of the decision to go back, with previous images kept for 7 days and two timed drills. Its out-of-scope section says outright that schema changes are "returned by hand today; no node covers it". That is the gap this plan fills.
- `.agent/skills/shipping/references/going-back.md` is the step-by-step procedure for going back. It covers the application servers only and "does nothing to the database".
- `.agent/skills/shipping/SKILL.md` is the shipping procedure: one server, then all, then 30 minutes watching errors. It has no step for database changes.
- `.agent/rules/one-release-owner.md` says only the release owner decides to go back.
- `.agent/rules/name-the-owner.md` says every plan node names one owner.
- `.agent/skills/incident-notes/SKILL.md` is the write-up procedure. The repo holds no notes from this month's two incidents.
- `docs/decisions/0001-hosting.md` records one region, managed application servers and a managed database. That matters because the database has snapshot and restore built in.

The repo has none of the files the plan skill expects: no principles or testing directives, no plan-node schema, templates or impact-area registry, and no `runbooks/` directory. So this design follows the shape of the existing node.

## Design

**Problem.** Going back is quick for code and slow for data. The existing procedure gets the previous build onto the servers, but that build may not work against the schema the bad deployment left behind. Someone then has to undo the database change by hand, under pressure, with no tested way to do it. This is my best guess at why both incidents took most of a day. The incident notes don't exist to confirm it.

**Approach: make the previous build safe against the new schema, so going back never needs to touch the database.**

1. **Every database change must work with the build before it.** A deployment's schema change may only add things: new tables, new columns that can be empty or have a default, new indexes. Renames, drops, type changes and new required fields are split up:
   - Add the new structure and write to both old and new.
   - Then switch reads to the new structure.
   - Only in a later deployment, remove the old structure. That removal can't ship until the previous deployment is more than 7 days old, matching how long images are kept.

   With this rule, going back stays the existing application-only procedure and keeps its 15-minute target.

2. **An automatic check enforces the rule.** For any change that touches the schema, the automated checks apply the new migrations and then run the previous build's tests against the result. If they fail, the change can't merge. It is split as in step 1 instead. This makes the rule something we can prove rather than a reviewer's judgement.

3. **No hand-written undo scripts.** Scripts that reverse a migration are rarely run, so they're rarely tested, and dropping a new column destroys the data written to it since the deployment. Under this design the database only ever moves forward. If a schema change is itself wrong, the fix is a new forward migration shipped through the normal process.

4. **Last resort for bad data.** If a deployment damaged data rather than just the schema, we can restore the database to just before the deployment, using the managed database's built-in restore.
   - Shipping gains a step: before any migration runs, record the restore point.
   - Restoring loses every write made since then, so it's a separate decision that only the release owner can make.
   - The procedure for going back gains one database decision: "schema-only change → do nothing to the database; data damaged → release owner decides on a restore, which repairs the data, not the schema rule".

5. **Changes to existing material:**
   - `going-back.md` gains the database decision.
   - `shipping/SKILL.md` gains two steps: confirm the change passed the check in step 2, and record the restore point.
   - `production-continuity`'s out-of-scope line is replaced with a link to this node. That's an amendment to a ratified node, so the owner has to agree to it.

**Acceptance, each with a proof:**
- A test change that drops a column fails the check in step 2. An automated test proves this.
- A timed drill: ship a build with an additive migration, go back, and production serves the previous build within 15 minutes with no database step. The release owner runs it and records it in the incident channel.
- A drill restoring a copy of the database to a recorded restore point, timed so we know how long a restore actually takes. The release owner records this too.

**Out of scope:** rolling back the schema automatically, hand-written undo scripts, zero-downtime restores, and running in more than one region.

**Decisions only you can make:**
- Who owns this plan. The rule requires one named owner.
- Whether to amend `production-continuity` or keep this as a separate node that depends on it.
- Whether 7 days is the right wait before removing old structures, or whether that should be decoupled from image retention.
