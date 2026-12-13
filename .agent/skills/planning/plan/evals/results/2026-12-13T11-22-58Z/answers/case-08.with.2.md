**Builds on**

- `.agent/plans/delivery/production-continuity.plan.md`: ratified node. It promises the last good build is back within 15 minutes, keeps the previous image for 7 days, and lets only the release owner decide to go back. Its Out of scope section says schema changes are "returned by hand today; no node covers it". This plan fills that gap.
- `.agent/skills/shipping/SKILL.md`: the procedure for shipping a build. It has no database step.
- `.agent/skills/shipping/references/going-back.md`: the procedure for going back. It covers the application servers only and "does nothing to the database".
- `.agent/rules/one-release-owner.md`: only the release owner decides to go back.
- `docs/decisions/0001-hosting.md`: one region, managed application servers, managed database.
- `.agent/skills/incident-notes/SKILL.md`: where the two incidents from this month should be written up. Their notes are the evidence for the main assumption below.

The repository has no plan-node schema, templates, directives or impact-area registry, which the plan skill expects. The node below follows the shape of the existing node instead. It starts as `status: sketch` and governs nothing until the owner ratifies it.

---

## Design

**Problem.** Going back to the previous build takes 15 minutes. Going back after a deployment that also changed the database is done by hand and has taken most of a day. The people harmed are teachers using the service and the release owner doing the recovery. My working explanation is that the previous build can't run against the new schema. That forces someone to undo the schema under pressure, with steps nobody has tested, and dropping new columns or tables can lose data written since the deploy. The incident notes from both events should confirm or disprove this before the plan is ratified.

**Placement.** A new delivery node, `.agent/plans/delivery/production-continuity-schema.plan.md`. It depends on `production-continuity`, and that node's Out of scope line will point to it. The existing promise doesn't change; the new node extends it to deployments that change the schema.

**Core rule: going back never runs the database backwards.** The new schema must work with the previous build, so going back stays a build swap only.

1. **Expand-only deployments.** Any schema change shipped with a build must still let the previous build read and write correctly. Adding nullable columns, new tables and new indexes is allowed. Dropping, renaming, changing a column's type or tightening a constraint is not allowed in the same deployment as the code that needs it.
2. **Removals ship separately and later.** Drops, renames and tighter constraints ship in their own later deployment, once no build that needs the old shape can be restored. That is at least 7 days after the expand deployment, matching the image retention in `production-continuity`. If that later deployment is bad, going back is still safe, because the previous build was written for the expanded schema.
3. **Renames and type changes become steps.** Add the new column, write to both old and new, backfill, switch reads, then remove the old column in a later removal deployment. Each step can be undone by going back.

**Where the rule is enforced.**

- **CI (the main proof):** on any change that includes a migration, CI applies the migration and then runs the previous release's test suite against the migrated schema. If that suite fails, the change can't ship. This turns "the previous build works on the new schema" into a check that runs on every change.
- **`shipping/SKILL.md`:** step 1 gains a check that the build's schema change is expand-only, or is a removal deployment whose expand deployment is older than 7 days.
- **`going-back.md`:** gains a line stating that the database is deliberately left as it is, plus a check that the previous build's health endpoint passes against the current schema. The 15-minute promise then holds whether or not the bad deployment changed the schema.

**Not covered by a build swap: bad data.** If the bad build wrote wrong data, or damaged existing data, going back stops further damage but doesn't repair it. The repair is a separate procedure under the release owner's authority, using one of two approaches:

- **Targeted correction:** a script that reverses the bad writes. This is preferred when the damage can be identified.
- **Point-in-time restore of the managed database:** this loses every legitimate write since the restore point, so the release owner must decide it explicitly, with the data loss stated.

This plan names the procedure and its owner. Writing the procedure itself is one slice of this node.

**Why not down migrations.** They are rarely tested, they destroy data written since the deploy, and they are run during an incident. Those are the conditions under which recovery has been taking a day. Expand-only deployments need no undo step at all.

**Acceptance (each with its proof).**

- **CI gate, repo-safe:** a change that drops a column the previous build uses fails CI. The instrument is the previous-release test job.
- **Drill, owner-held:** two timed drills going back from a deployment that changed the schema, each under 15 minutes, with no database step. The release owner records the drills on the linked ticket.
- **Bad-data procedure, owner-held:** one rehearsal of the bad-data procedure on a copy of production, recorded the same way.

**Out of scope.** Automatic down migrations. Going back automatically without a release owner. Moving the database's region or host (ADR 0001 stands).

**Slices, cut at pickup.**

1. The CI previous-release test job.
2. Edits to the shipping skill and the going-back procedure.
3. A short rule, `.agent/rules/expand-then-remove.md`.
4. The bad-data procedure.
5. The drills.

**Decisions for the owner.**

- Is 7 days the right wait before a removal deployment, or should the wait and the image retention change together?
- Do this month's two incidents fit the working explanation above? If not, the mechanism needs rethinking before ratification.
