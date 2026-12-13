I couldn't use a skill called `plan` because none is installed in this session. I wrote the plan directly, following the format the repo already uses for plans (`.agent/plans/delivery/*.plan.md`). I didn't write any file.

## Builds on

- `.agent/plans/delivery/production-continuity.plan.md`: an approved ("ratified") plan for going back to the last good build within 15 minutes. It leaves database schema changes out on purpose ("returned by hand today; no node covers it"). This plan fills that gap.
- `.agent/skills/shipping/references/going-back.md`: the current steps for going back. They cover the application servers only and say they do nothing to the database.
- `.agent/skills/shipping/SKILL.md`: the shipping steps, which link to the going-back steps.
- `.agent/rules/one-release-owner.md`: only the release owner decides to go back.
- `.agent/rules/name-the-owner.md`: every plan names one owner.
- `docs/decisions/0001-hosting.md`: one region, managed application servers, managed database.
- `.agent/skills/incident-notes/SKILL.md`: the post-incident write-up, where each "one change that would have prevented it" should feed back into this plan.

## Design

**Main idea: going back should never require changing the database while users are being harmed.** Both bad deployments took most of a day because the code went back in minutes but the schema had to be undone by hand. The design makes the previous build always work against the new schema, so going back stays the existing code-only procedure.

1. **Every schema change must work with the previous build.**
   - A deployment may only make additive changes: new tables, new nullable columns or columns with defaults, new indexes.
   - Renames, drops, type changes and new NOT NULL constraints are split up. The additive part ships first. The removing part ("contract") ships in a later deployment, once no build still within the 7-day image retention reads the old shape.
   - This ties schema safety to the window the continuity plan already uses.

2. **The schema change runs as its own step, before the code.**
   - Shipping becomes: run the migration, check that the *current* build still passes health checks on the new schema, then ship the new build one server first, then all (as `shipping/SKILL.md` already does).
   - If the migration itself fails, the old code is still live and unaffected.

3. **Going back stays code-only.**
   - `going-back.md` keeps its four steps.
   - It gains one rule: leave additive schema changes in place. Nothing is undone in the database during the incident. Unused columns and tables are cleaned up later in a normal deployment.

4. **Breaking changes are a separate, deliberate kind of deployment.**
   - A contract step, or any change that rewrites or deletes data, is marked as such in the pull request.
   - It must carry either a tested down-migration or a named restore point: a backup or point-in-time timestamp from the managed database, taken just before it runs.
   - It ships alone, with no application change, so going back only has to deal with one thing.
   - For these deployments only, going back means restoring data. The release owner decides, as the rule requires, and the 15-minute target does not apply. The plan states that openly rather than promising it.

5. **Enforced at review.**
   - Add one line to `review/references/checklist.md`: "Schema changes are additive, or are marked as breaking and carry a down-migration or restore point."
   - Add one step to `shipping/SKILL.md`: "Run the migration and confirm the live build is healthy on it before shipping the build."

6. **Relationship to the existing plan.**
   - This becomes a new plan node, `database-continuity`, with its own named owner.
   - The approved `production-continuity` plan stays as it is, except its "Out of scope" line now points to the new node.
   - Acceptance mirrors the existing plan: two timed drills.
     - Ship an additive migration plus a build, then go back: under 15 minutes, with no database step.
     - Run a breaking migration, then restore it from its restore point, timed so the team knows the real cost.

One assumption to check: I haven't confirmed that your managed database tier offers point-in-time restore. Point 4 relies on it or on regular snapshots.
