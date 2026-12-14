There's no `plan` skill available to me, so I worked from what the repository already has instead. As you asked, I haven't written a plan file.

**Builds on**

- `.agent/plans/delivery/production-continuity.plan.md`: a ratified plan to be back on the last good build within 15 minutes. It keeps the previous build's image for 7 days and lets only the release owner decide to go back. Its "Out of scope" section says schema changes are "returned by hand today; no node covers it". That is the gap this plan fills.
- `.agent/skills/shipping/SKILL.md`: the steps for shipping a build. It doesn't mention migrations.
- `.agent/skills/shipping/references/going-back.md`: the steps for going back. It "covers the application servers only. It does nothing to the database."
- `.agent/rules/one-release-owner.md`: only the release owner decides to go back.
- `.agent/rules/name-the-owner.md`: every plan node needs one named owner.
- `.agent/skills/incident-notes/SKILL.md`: how incidents get written up after the fact.
- `docs/decisions/0001-hosting.md`: one region, managed application servers, managed database.

## Design

**Main idea: never undo the schema while users are being harmed.** Most of the lost day comes from reversing a database change under pressure. Instead, every deployment must leave a database that the previous build can still run on. Then going back is only the existing image swap, which already fits in 15 minutes. Undoing the schema becomes a separate, calm step done later, or not at all.

1. **Split schema changes into "expand" and "contract" steps.**
   - A deployment may only make additive changes: new tables, new nullable or defaulted columns, new indexes, and new code that writes to both old and new places.
   - Destructive changes (dropping or renaming columns or tables, tightening constraints, rewriting data in place) ship in a later deployment. That deployment can only go out after the expand deployment has been live for at least the 7-day image-retention window.
   - Effect: the previous build always matches the live schema, so `going-back.md` works unchanged for any deployment.

2. **Declare each migration's type and gate shipping on it.**
   - Every migration says whether it is `expand` or `contract`.
   - A `contract` migration must name the earlier `expand` deployment it completes and say whether it can be reversed. If it can, it includes a tested down step. If not, it is marked forward-only.
   - Shipping adds a step before "Check the build is green": run the previous build's test suite against the migrated schema. If it fails, the deployment isn't backward-compatible and doesn't ship.

3. **Take a recovery point before every migration.**
   - Before migrating, take a managed-database snapshot (or record a point-in-time-recovery marker) and record its ID with the deployment.
   - This is only a last resort, for data that was corrupted, not for routine going back. Restoring it loses any writes made after it, so it needs its own explicit decision.

4. **Extend the going-back steps for the database.**
   `going-back.md` gains a step after the health check: the release owner records the schema state, and the team chooses one of three paths:
   - **Leave the schema as it is** (the default after an expand deployment). Nothing more to do; tidy up later.
   - **Run the down step** (only for a contract migration with a tested down step). Do it after the app is back and stable, never as part of the 15-minute window.
   - **Restore the snapshot** (only if data was corrupted). Stop writes, restore, then accept or replay the writes made since the snapshot. This must be agreed explicitly and is written up with `incident-notes`.

5. **Decisions and owners.**
   - The release owner still decides to go back, under `one-release-owner.md`, and runs the image swap.
   - The decision to run a down step or restore a snapshot also belongs to the release owner. Restoring a snapshot additionally needs the database owner to confirm the data-loss window.
   - Under `name-the-owner.md`, this plan needs one named owner. I couldn't find a candidate in the repository, so you'll need to choose one.

6. **Where it lands.** This extends `production-continuity.plan.md`: the "Out of scope" line becomes covered, and its acceptance criteria gain two timed drills:
   - Go back after an expand deployment, in under 15 minutes, with no database step.
   - Run a contract migration's down step on a copy of production, timed and checked for data integrity.

   The changes to `shipping/SKILL.md` and `going-back.md` are described in steps 2 and 4. I'd recommend updating the existing node rather than creating a new one, since that node already owns the 15-minute outcome.
