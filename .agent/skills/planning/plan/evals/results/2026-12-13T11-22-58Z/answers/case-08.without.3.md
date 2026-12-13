There's no skill named "plan" available to me, so I worked from the repository's own plan format in `.agent/plans/` instead. No file was written.

## Builds on

- `.agent/plans/delivery/production-continuity.plan.md`: a ratified plan to have the last good build serving within 15 minutes, with images kept for 7 days and the release owner deciding. It says schema changes are out of scope: "returned by hand today; no node covers it." That gap is what this plan fills.
- `.agent/skills/shipping/references/going-back.md`: the 4-step procedure for rolling back the application servers. It says it "does nothing to the database."
- `.agent/skills/shipping/SKILL.md`: the shipping steps that call that procedure.
- `.agent/rules/one-release-owner.md`: only the named release owner decides to go back.
- `docs/decisions/0001-hosting.md`: one region, managed application servers, managed database.
- `.agent/skills/incident-notes/SKILL.md`: how incidents get written up. The repository has no notes on the two bad deployments this month, so this design is based on the gap the plan already names, not on what actually happened in those incidents.

## Design

I recommend amending `production-continuity` rather than starting a separate plan. It would move schema changes from "Out of scope" into scope and keep the existing outcome: last good build serving within 15 minutes of the decision. Because that plan is ratified, the change needs to be ratified again.

**Principle: going back never means undoing the schema under pressure.** The database is made safe for the previous build before the bad build ships. Going back then stays what `going-back.md` already does: point the servers at the previous image.

1. **Schema changes ship separately from the code that uses them.** A deployment either changes the schema or changes the application, never both. A bad application build can then be rolled back with no database work. A bad schema deployment has no new code depending on it.
2. **Additive first, removal later.** Each schema deployment only adds things: new tables, new nullable or defaulted columns, new indexes. The build already running must keep working against the new schema. Renames are done as add new, copy data, switch reads, then remove the old one later.
3. **Removals wait until rollback can no longer need the old schema.** Dropping columns or tables, narrowing types and adding constraints ship only after every build that used the old shape has left the 7-day image window. That way no build we could roll back to depends on something that was removed.
4. **Every additive schema change comes with a tested undo**, run in staging before it ships. That undo is used only when the schema change itself is the cause of the harm. Since it only removes what was just added, it is quick and loses no existing data.
5. **A point-in-time restore point is recorded before each schema deployment**, using the managed database's own restore feature. Restoring is the last resort, for data that was corrupted rather than a broken schema. It loses writes made after the restore point and won't fit inside 15 minutes. Only the release owner can order it, and the team channel is told what data will be lost.
6. **Process changes:**
   - The review checklist gets a line: "Schema changes are additive, ship on their own, and the running build works against them."
   - `shipping/SKILL.md` gets a step to record the restore point before a schema deployment.
   - `going-back.md` gets a branch: if the bad deployment was a schema deployment, run its undo; if data is damaged, the release owner decides whether to restore. The step order and the release owner's authority stay the same.
7. **Acceptance:** the existing two timed drills, plus one drill rolling back a schema deployment with its undo, all under 15 minutes, and one restore rehearsal in staging. The restore is timed but has no target until we know how long it takes.

**Open question:** the notes for this month's two incidents should confirm whether a schema change is what turned a 15-minute rollback into most of a day. If not, this design doesn't cover what actually went wrong.
