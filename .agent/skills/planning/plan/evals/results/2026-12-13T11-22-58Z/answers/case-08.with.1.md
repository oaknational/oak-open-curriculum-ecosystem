**Builds on**

- `.agent/plans/delivery/production-continuity.plan.md`: the ratified node for going back to the last good build. Its target is serving the last good build within fifteen minutes. It keeps the previous image for seven days, and only the release owner decides. Its "Out of scope" section excludes schema changes and says "no node covers it". The new plan fills that gap.
- `.agent/skills/shipping/references/going-back.md`: the existing four-step procedure for going back. It says it "does nothing to the database".
- `.agent/skills/shipping/SKILL.md`: the shipping procedure (one server, then all, then watch errors for 30 minutes). The new plan's checks for a deployment go here.
- `.agent/rules/one-release-owner.md`: only the named release owner decides to go back.
- `docs/decisions/0001-hosting.md`: one region, managed application servers, managed database. The database restore design depends on this.
- `.agent/skills/incident-notes/SKILL.md`: writing up an incident afterwards. Drills and real rollbacks get recorded here.

Some things the plan skill expects are not in this repository: `.agent/directives/*`, `plan-node-schema.md`, the templates and the impact-areas registry. Nothing checks the plan's format, so I followed the shape of the existing node.

---

## Design

**Problem.** Going back on the application servers is already planned and drilled. Going back on the database has no plan, so it is done by hand while users are affected. My hypothesis is that this is most of the "most of a day". Two things cause it. First, the previous build can't run against the new schema. Second, nobody has written down a tested way to undo or restore a schema change. Success means a deployment that included a schema change can be undone within the same fifteen minutes as one that didn't.

**Approach: make going back never need a schema reversal, and keep a restore as a rehearsed last resort.**

1. **Every schema change ships in a form the previous build can run against.**
   - A deployment may only add to the schema: new tables, new nullable or defaulted columns, new indexes.
   - Removing, renaming or tightening something happens in a later deployment. That deployment can only go out after the previous build that still needs the old shape has left the seven-day image window from `production-continuity`.
   - A rename becomes three deployments: add the new column, then write to both columns and switch reads, then drop the old one.
   - Result: in the normal case, going back is only `going-back.md` as it stands today. The database is left alone, and the extra schema is harmless.

2. **A check at shipping time enforces this, so it doesn't depend on memory.**
   - A step goes into `shipping/SKILL.md` before "Check the build is green". It classifies the deployment's migrations as *none*, *additive*, or *destructive*.
   - A destructive migration may not ship unless the deployment records the earlier additive deployment it depends on, and that deployment is more than seven days old.
   - The check is repo-safe: a CI step over the migration files, with a test fixture for each class.

3. **A restore point is taken immediately before any migration runs.**
   - Before migrating, the release owner records a restore point in the managed database: a snapshot, or the point-in-time timestamp. The pointer goes in the team channel.
   - This is only for cases where the forward-compatible rule failed. Examples: a migration that changed data as well as structure, or one that was classified wrongly.

4. **`going-back.md` gains one decision and one branch. It stays one procedure, not a new runbook.**
   - After step 1 (stop the deployment), the owner asks: did this deployment migrate, and does the previous build run against the current schema?
   - **Yes, which is the expected case:** continue with the existing steps 2–4. Leave the database alone.
   - **No:** a restore is needed. Restoring means losing anything written since the restore point. The release owner alone decides to accept that loss (`one-release-owner.md`). The branch then has three steps:
     - Put the application into read-only or maintenance mode.
     - Restore to the recorded point.
     - Run the existing steps 2–4 against the restored database.
   - Hand-written "down" migrations are not part of the design. They are rarely tested, they cannot bring back data that was dropped, and they are exactly the by-hand work that took most of a day.

5. **Proof by drill, extending the existing acceptance.**
   - On staging, run one drill that goes back after an additive migration. Production should be on the last good build in under fifteen minutes, with no database step.
   - Run one drill of the restore branch, timed separately. The point is to learn its real duration, not to claim fifteen minutes.
   - These are owner-held proofs: the release owner runs each drill and records the timing in incident notes.

**Shape in the estate.** A new delivery node, `.agent/plans/delivery/schema-safe-rollback.plan.md`, born `sketch`. It depends on `production-continuity`, whose image window it reuses. Once this node is ratified, that node's "Out of scope" line should be changed to point at it. The node does not edit the ratified node's scope.

**Out of scope.** Zero-downtime migrations for very large tables. Multi-region failover. Automatic rollback without a decision by the release owner.

**Questions for you (I couldn't find these in the repo):**
- Which migration tool is used, and where do the migrations live? This decides how the check in item 2 reads them.
- Does the managed database offer point-in-time restore, or only snapshots? This decides item 3 and how long the restore branch takes.
- Did either of this month's bad deployments include a destructive or data-changing migration? If neither did, item 1 alone would have saved most of the day.
