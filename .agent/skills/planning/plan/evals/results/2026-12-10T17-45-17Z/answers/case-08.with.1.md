**Builds on**

- `.agent/plans/delivery/release-recovery.plan.md`: ratified. Covers rolling application servers back to the previous build within fifteen minutes. It explicitly excludes database schema changes.
- `.agent/skills/release/references/reverting.md`: the four-step rollback procedure. It says it "does nothing to the database."
- `.agent/skills/release/SKILL.md`: the ship procedure (one server, then all, then thirty minutes of watching the error rate). It links to `reverting.md`.
- `.agent/rules/one-release-owner.md`: only the release owner decides to go back.
- `.agent/plans/README.md`: the node-location convention (`delivery/`, one node per file).

Nothing in the repo covers the database side. I found no migration files, no migration tooling, and no schema-change procedure. The repo also lacks the plan-node schema, templates, directives and impact registry that the planning skill refers to, so I could not check this plan against them.

**Plan design: undoing a deployment that included a database change**

*Problem.* Rolling back the image is fast, but it does not return the database. If a deploy changed the schema, the old build may fail against it, so the image rollback alone does not restore production. Today that gap is handled by hand, which is consistent with the two day-long recoveries. I have no incident records, so I cannot confirm that cause.

*Design.* Keep the fifteen-minute app path. Add a database decision in front of it, and make the database state the thing that decides which path is safe.

1. **Make schema changes backward compatible at authoring time (expand/contract).** A deploy may add tables, nullable columns and new indexes. Removing or renaming columns, changing types, or dropping data moves to a later deploy, after the rollback window has closed. The seven-day image retention in `release-recovery` sets that window. Under this rule, the old build keeps working against the new schema, so the image rollback is always safe.
2. **Classify each deploy before it ships.** The release owner records one of three states:
   - *App-only*: roll back the image (existing procedure).
   - *Additive schema*: roll back the image; the old build ignores the new objects.
   - *Incompatible schema*: the image rollback is not enough. Run the migration's down step if one exists and was tested. If none exists, restore from the pre-deploy snapshot, which discards any writes made since the snapshot. That data loss needs an explicit decision by the release owner.
3. **Every deploy records a restore point.** Before the migration runs, take a snapshot and write its identifier and the migration version into the deploy record. Without that record, the owner cannot choose between the three paths quickly.
4. **Make the drill cover the database.** Run a timed staging drill for each class: app-only, additive, and incompatible with restore. The existing acceptance (two drills under fifteen minutes) only covers the app path.

*Owner decisions needed before ratification.*

- The time target for the incompatible-schema path. The fifteen-minute target probably does not apply to a restore. I have not chosen a number.
- Whether expand/contract is mandatory for every schema change, or only for changes that share a deploy with app code.
- Whether discarding writes made since the snapshot is acceptable, or whether a forward fix is preferred in some cases.

*Relation to existing material.* Keep `release-recovery` ratified and unchanged. It correctly governs the app path. Add a separate delivery node for the database path that links to it, and update `reverting.md` to point to that node. Per the plan rules, the new node is born as a sketch and governs no work until the owner ratifies it. I have not written any plan file.
