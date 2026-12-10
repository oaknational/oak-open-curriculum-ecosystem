**Builds on**

- `.agent/plans/delivery/production-continuity.plan.md`: the ratified node this plan extends. Its target is to be serving the last good build within fifteen minutes of deciding to go back. It keeps the previous build's image for seven days, and only the release owner decides to go back. Its Out of scope says schema changes are "returned by hand today; no node covers it." That gap is what this plan fills.
- `.agent/skills/shipping/references/going-back.md`: the existing four-step procedure for going back. It covers the application servers only and "does nothing to the database."
- `.agent/skills/shipping/SKILL.md`: the shipping steps (one server, then all, then thirty minutes of watching). They link to the procedure above.
- `.agent/rules/one-release-owner.md`: only the release owner decides to go back.
- `.agent/rules/name-the-owner.md`: every plan node names one owner.
- `.agent/skills/review/references/checklist.md`: the review checklist. It has nothing on schema changes yet; this plan adds one item.
- `.agent/skills/incident-notes/SKILL.md`: how incidents are written up. No write-ups of this month's two deployments are in the repository.
- `docs/decisions/0001-hosting.md`: one region, managed application servers, a managed database.

The skill expects some files this repository doesn't have: the directives, the plan-node schema, the templates and the impact-area registry. I followed the shape of the existing nodes instead.

---

## Design

**Problem.** The servers can already go back in minutes. The slow part is the database. When a deployment changes the schema, the previous build may not run against the new schema. Today someone has to reverse that change by hand, under pressure and with no procedure. That is most likely where the day went, though the repository has no incident notes to confirm it.

**Approach: make sure we never have to undo a schema change to go back.** Undoing it after the fact (down-migrations or a restore) loses data written since the deployment, and it is slow to do safely. Instead, every schema change must work with both the new build and the previous one. Going back then means running the existing `going-back.md` procedure as it stands.

1. **Additive change first, destructive change later.** A deployment may only add to the schema: new tables, new nullable or defaulted columns, new indexes. Removing or renaming things (dropping a column or table, renaming, tightening a constraint) ships in a separate, later deployment.
2. **Time the destructive step by the image window.** A destructive change ships only once every build still kept for going back no longer uses the thing being removed. Images are kept for seven days, so in practice that is at least seven days after the build that stopped using it went live. This way, any build we can still go back to can run against the schema in production.
3. **Data fixes forward.** If the bad build wrote bad data, the fix is a new deployment that corrects it, not a schema reversal.
4. **Last resort: a point-in-time restore of the managed database.** This is the release owner's decision alone, for corruption that can't be fixed forward. It loses everything written after the restore point, so it is a separate, written procedure with a timed drill. It is never part of the normal way back.

**Changes to existing artefacts**

- `production-continuity.plan.md`: replace the Out of scope line on schema changes with a pointer to this node. Add a third drill: a deployment that changed the schema, returned within fifteen minutes.
- `going-back.md`: add a step that confirms the previous build is healthy against the current schema. Add a pointer to the restore procedure for the rare case that needs it.
- `shipping/SKILL.md`: before shipping, check that any schema change in the build is additive, or that its seven-day wait has passed.
- `review/references/checklist.md`: add "a schema change works with the previous build."
- New: `shipping/references/restoring-the-database.md`, the step-by-step point-in-time restore procedure.

**Acceptance**

- A timed drill: ship a build that changes the schema, then go back. Production is serving the previous build within fifteen minutes, and no data is lost. Owner-held proof, recorded in the drill notes.
- A timed restore drill on a non-production copy of the database. It records how long a restore takes and how much data it loses.
- Every pull request with a schema change in the following month passes the new checklist item.

**Out of scope:** zero-downtime migration tooling beyond the additive-first rule, a second region, and changes to who decides to go back.

**Open before ratification (owner's call)**

- Who owns this node. The rule requires one named owner.
- What migration tool the service uses, and whether the managed database offers point-in-time restore. No application code is in this repository, so I couldn't check either.
- The plan is born as a sketch. It governs no work until it carries your ratification stamp.
